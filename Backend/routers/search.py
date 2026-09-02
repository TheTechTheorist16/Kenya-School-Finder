from typing import List, Optional

from fastapi import APIRouter, Query
from sqlalchemy.orm import joinedload

from database import SessionLocal
from models import (
    School,
    SubjectCombination,
    SchoolCombination
)

from services.school_stats import get_school_stats
from services.recommendation import calculate_score


router = APIRouter()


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

):

    db = SessionLocal()

    try:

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

        if school_name:

            query = query.filter(
                School.name.ilike(
                    f"%{school_name}%"
                )
            )


        if county:

            query = query.filter(
                School.county == county
            )


        if sub_county:

            query = query.filter(
                School.sub_county == sub_county
            )


        if institution_type:

            query = query.filter(
                School.institution_type
                == institution_type
            )


        schools = query.all()


        # ----------------------------------------------------
        # SELECTED SUBJECTS
        # ----------------------------------------------------

        selected = {
            subject.strip()
            for subject in subjects
            if subject.strip()
        }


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

                if combination_code:

                    if (
                        combo.combination_code
                        != combination_code
                    ):
                        continue


                # ============================================
                # SUBJECT SEARCH
                # ============================================

                elif selected:

                    combo_subjects = {

                        subject.strip()

                        for subject
                        in combo.combination_name.split(",")

                    }


                    if not selected.issubset(
                        combo_subjects
                    ):
                        continue


                # ============================================
                # COMBINATION-SPECIFIC FILTERS
                # ============================================

                if cluster:

                    if (
                        relationship.cluster
                        != cluster
                    ):
                        continue


                if gender:

                    if (
                        relationship.gender
                        != gender
                    ):
                        continue


                if accommodation:

                    if (
                        relationship.accommodation
                        != accommodation
                    ):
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
            # IF A COMBINATION/SUBJECT SEARCH WAS USED,
            # REQUIRE AT LEAST ONE MATCH
            # ------------------------------------------------

            if (
                (combination_code or selected)
                and not matching
            ):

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
                    combination_code,

                "match_count":
                    len(matching),

                "recommendation_score":
                    score

            })


        # ----------------------------------------------------
        # SORT BY RECOMMENDATION SCORE
        # ----------------------------------------------------

        results.sort(

            key=lambda school:
                school["recommendation_score"],

            reverse=True

        )


        return results


    finally:

        db.close()