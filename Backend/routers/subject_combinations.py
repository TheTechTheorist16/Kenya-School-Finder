from typing import Optional

from fastapi import APIRouter
from sqlalchemy import func
from database import SessionLocal
from models import School, SchoolCombination, SubjectCombination
from services.search_text import normalize_school_search

router = APIRouter()


# ============================================================
# GET SUBJECT COMBINATIONS
# ============================================================

@router.get("/subject-combinations")
def get_subject_combinations(
    track: Optional[str] = None,
    combination_code: Optional[str] = None,
    pathway: Optional[str] = None,
    county: Optional[str] = None,
    school_name: Optional[str] = None,
    subject: Optional[str] = None,
):

    db = SessionLocal()

    try:

        query = (
            db.query(
                SubjectCombination,
                func.count(func.distinct(SchoolCombination.school_id)).label("school_count"),
            )
            .join(
                SchoolCombination,
                SchoolCombination.government_id == SubjectCombination.government_id,
            )
            .join(School, School.school_id == SchoolCombination.school_id)
        )

        if track and track.strip():
            query = query.filter(
                func.upper(func.trim(SubjectCombination.track)) == track.strip().upper()
            )

        if pathway and pathway.strip():
            query = query.filter(
                func.upper(func.trim(SubjectCombination.pathway)) == pathway.strip().upper()
            )

        if county and county.strip():
            county_value = " ".join(county.strip().upper().split())
            county_variants = {county_value}
            if county_value in {"HOMA BAY", "HOMABAY"}:
                county_variants.update({"HOMA BAY", "HOMABAY"})
            elif county_value in {"MURANG'A", "MURANGA"}:
                county_variants.update({"MURANG'A", "MURANGA"})
            query = query.filter(func.upper(func.trim(School.county)).in_(county_variants))

        normalized_school_name = normalize_school_search(school_name)
        if normalized_school_name:
            normalized_school_field = func.replace(func.trim(School.name), " ", "")
            query = query.filter(normalized_school_field.ilike(f"%{normalized_school_name}%"))

        if subject and subject.strip():
            query = query.filter(SubjectCombination.combination_name.ilike(f"%{subject.strip()}%"))

        if combination_code and combination_code.strip():

            query = query.filter(
                func.upper(func.trim(SubjectCombination.combination_code))
                == combination_code.strip().upper()
            )

        combinations = (
            query
            .group_by(
                SubjectCombination.government_id,
                SubjectCombination.combination_code,
                SubjectCombination.combination_name,
                SubjectCombination.pathway,
                SubjectCombination.track,
            )
            .order_by(
                SubjectCombination.combination_code
            )
            .all()
        )

        return [
            {
                "code": combo.combination_code,
                "name": combo.combination_name,
                "pathway": combo.pathway,
                "track": combo.track,
                "government_id": combo.government_id,
                "school_count": school_count,
            }
            for combo, school_count in combinations
        ]

    finally:

        db.close()


# ============================================================
# DEBUG TRACKS
# ============================================================

@router.get("/debug-tracks")
def debug_tracks():

    db = SessionLocal()

    try:

        tracks = (
            db.query(
                SubjectCombination.track
            )
            .filter(
                SubjectCombination.track.isnot(None)
            )
            .distinct()
            .order_by(
                SubjectCombination.track
            )
            .all()
        )

        return [
            track[0]
            for track in tracks
        ]

    finally:

        db.close()


# ============================================================
# DEBUG COUNT
# ============================================================

@router.get("/debug-count")
def debug_count():

    db = SessionLocal()

    try:

        total = (
            db.query(
                SubjectCombination
            )
            .count()
        )

        unique_codes = (
            db.query(
                SubjectCombination.combination_code
            )
            .filter(
                SubjectCombination.combination_code.isnot(None)
            )
            .distinct()
            .count()
        )

        return {
            "total_rows": total,
            "unique_codes": unique_codes
        }

    finally:

        db.close()


# ============================================================
# DEBUG ALL COMBINATIONS
# ============================================================

@router.get("/debug-all-combinations")
def debug_all_combinations():

    db = SessionLocal()

    try:

        combinations = (
            db.query(
                SubjectCombination
            )
            .order_by(
                SubjectCombination.combination_code
            )
            .limit(500)
            .all()
        )

        return [
            {
                "code": combo.combination_code,
                "name": combo.combination_name,
                "pathway": combo.pathway,
                "track": combo.track,
                "government_id": combo.government_id
            }
            for combo in combinations
        ]

    finally:

        db.close()
