from typing import List, Optional

from fastapi import APIRouter, Query
from sqlalchemy import func
from sqlalchemy.orm import joinedload

from database import SessionLocal
from models import (
    School,
    SubjectCombination,
    SchoolCombination
)

from services.school_stats import get_school_stats
from services.recommendation import calculate_score
from services.search_text import normalize_school_search


router = APIRouter()


def _norm(value: Optional[str]) -> Optional[str]:
    if value is None:
        return None
    cleaned = " ".join(value.strip().upper().split())
    return cleaned or None


def _county_variants(county: str) -> list[str]:
    variants = {county}
    if county in {"HOMA BAY", "HOMABAY"}:
        variants.update({"HOMA BAY", "HOMABAY"})
    elif county in {"MURANG'A", "MURANGA"}:
        variants.update({"MURANG'A", "MURANGA"})
    return list(variants)


def _category_variants(category: str) -> list[str]:
    variants = {category}
    if category in {"INTEGRATED", "INTERGRATED"}:
        variants.update({"INTEGRATED", "INTERGRATED"})
    return list(variants)


# ============================================================
# SCHOOL SEARCH
# ============================================================

@router.get("/search")
def search_schools(

    combination_code: Optional[str] = None,

    subjects: List[str] = Query(default=[]),

    school_name: Optional[str] = None,

    county: Optional[str] = None,

    sub_county: Optional[str] = None,

    cluster: Optional[str] = None,

    gender: Optional[str] = None,

    accommodation: Optional[str] = None,

    institution_type: Optional[str] = None,

    pathway: Optional[str] = None,

    track: Optional[str] = None,

    category: Optional[str] = None,

    limit: Optional[int] = Query(default=None, ge=1, le=500),

):

    db = SessionLocal()

    try:

        norm_combo_code = _norm(combination_code)
        norm_county = _norm(county)
        norm_sub_county = _norm(sub_county)
        norm_cluster = _norm(cluster)
        norm_gender = _norm(gender)
        norm_accommodation = _norm(accommodation)
        norm_institution_type = _norm(institution_type)
        norm_pathway = _norm(pathway)
        norm_track = _norm(track)
        norm_category = _norm(category)

        # ----------------------------------------------------
        # LOAD SCHOOLS + RELATIONSHIPS + COMBINATIONS
        # ----------------------------------------------------

        query = (
            db.query(School)
            .options(
                joinedload(
                    School.combinations
                ).joinedload(
                    SchoolCombination.combination
                )
            )
        )


        # ----------------------------------------------------
        # BASIC SCHOOL FILTERS
        # ----------------------------------------------------

        normalized_school_name = normalize_school_search(school_name)
        if normalized_school_name:
            normalized_school_field = func.replace(func.trim(School.name), " ", "")
            query = query.filter(
                normalized_school_field.ilike(f"%{normalized_school_name}%")
            )


        if norm_county:

            query = query.filter(
                func.upper(func.trim(School.county)).in_(
                    _county_variants(norm_county)
                )
            )


        if norm_sub_county:

            query = query.filter(
                func.upper(func.trim(School.sub_county))
                == norm_sub_county
            )


        if norm_institution_type:

            query = query.filter(
                func.upper(func.trim(School.institution_type))
                == norm_institution_type
            )


        # Narrow schools in SQL when combination_code is specified
        if norm_combo_code:
            matching_school_ids = (
                db.query(SchoolCombination.school_id)
                .join(SchoolCombination.combination)
                .filter(
                    func.upper(func.trim(SubjectCombination.combination_code))
                    == norm_combo_code
                )
                .distinct()
            )
            query = query.filter(School.school_id.in_(matching_school_ids))


        schools = query.all()


        # ----------------------------------------------------
        # SELECTED SUBJECTS (case-insensitive)
        # ----------------------------------------------------

        selected = {
            subject.strip().lower()
            for subject in subjects
            if subject.strip()
        }


        category_filter_set = (
            set(_category_variants(norm_category))
            if norm_category
            else None
        )

        combo_filter_active = bool(
            norm_combo_code
            or selected
            or norm_cluster
            or norm_gender
            or norm_accommodation
            or norm_pathway
            or norm_track
            or category_filter_set
        )

        results = []


        # ====================================================
        # PROCESS EACH SCHOOL
        # ====================================================

        for school in schools:

            matching = []


            # ------------------------------------------------
            # CHECK EACH SCHOOL ↔ COMBINATION RELATIONSHIP
            # ------------------------------------------------

            for relationship in school.combinations:

                combo = relationship.combination


                if not combo:
                    continue


                # ============================================
                # COMBINATION CODE SEARCH
                # ============================================

                if norm_combo_code:

                    if _norm(combo.combination_code) != norm_combo_code:
                        continue


                # ============================================
                # SUBJECT SEARCH
                # ============================================

                elif selected:

                    combo_subjects = {

                        subject.strip().lower()

                        for subject
                        in (combo.combination_name or "").split(",")
                        if subject.strip()

                    }


                    if not selected.issubset(
                        combo_subjects
                    ):
                        continue


                # ============================================
                # COMBINATION-SPECIFIC FILTERS
                # ============================================

                if norm_pathway:
                    combo_pathway = _norm(combo.pathway) or ""
                    if norm_pathway not in combo_pathway:
                        continue


                if norm_track:
                    combo_track = _norm(combo.track) or ""
                    if norm_track not in combo_track:
                        continue


                if norm_cluster:

                    if _norm(relationship.cluster) != norm_cluster:
                        continue


                if norm_gender:

                    if _norm(relationship.gender) != norm_gender:
                        continue


                if norm_accommodation:

                    if _norm(relationship.accommodation) != norm_accommodation:
                        continue


                if category_filter_set:

                    if _norm(relationship.category) not in category_filter_set:
                        continue


                # ============================================
                # MATCH FOUND
                # ============================================

                matching.append({

                    "government_id":
                        combo.government_id,

                    "code":
                        combo.combination_code,

                    "name":
                        combo.combination_name,

                    "pathway":
                        combo.pathway,

                    "track":
                        combo.track,

                    "cluster":
                        relationship.cluster,

                    "category":
                        relationship.category,

                    "gender":
                        relationship.gender,

                    "accommodation":
                        relationship.accommodation

                })


            # ------------------------------------------------
            # IF A COMBINATION/SUBJECT/RELATIONSHIP FILTER WAS
            # USED, REQUIRE AT LEAST ONE MATCH
            # ------------------------------------------------

            if combo_filter_active and not matching:

                continue


            # ------------------------------------------------
            # RECOMMENDATION SCORE
            # ------------------------------------------------

            score = calculate_score(
                school,
                matching
            )


            # ------------------------------------------------
            # RESULT
            # ------------------------------------------------

            results.append({

                "school_id":
                    school.school_id,

                "name":
                    school.name,

                "region":
                    school.region,

                "county":
                    school.county,

                "sub_county":
                    school.sub_county,

                "knec_code":
                    school.knec_code,

                "cluster":
                    school.cluster,

                "category":
                    school.category,

                "gender":
                    school.gender,

                "accommodation":
                    school.accommodation,

                "institution_type":
                    school.institution_type,

                "disability_type":
                    school.disability_type,

                "stats":
                    get_school_stats(school),

                "matching_combinations":
                    matching,

                "selected_combination":
                    norm_combo_code,

                "match_count":
                    len(matching),

                "recommendation_score":
                    score

            })


        # Keep result order neutral. The legacy recommendation_score field is
        # retained for API compatibility, but its cluster/type bonuses must not
        # decide which schools users or AI search results see first.
        results.sort(
            key=lambda school: (
                (school.get("name") or "").strip().casefold(),
                str(school.get("school_id") or ""),
            )
        )

        if limit is not None:
            results = results[:limit]


        return results


    finally:

        db.close()
