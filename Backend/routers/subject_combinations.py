from typing import Optional

from fastapi import APIRouter
from sqlalchemy import func
from database import SessionLocal
from models import SubjectCombination

router = APIRouter()


# ============================================================
# GET SUBJECT COMBINATIONS
# ============================================================

@router.get("/subject-combinations")
def get_subject_combinations(
    track: str,
    combination_code: Optional[str] = None
):

    db = SessionLocal()

    try:

        query = (
            db.query(SubjectCombination)
            .filter(
                func.upper(func.trim(SubjectCombination.track))
                == track.strip().upper()
            )
        )

        if combination_code and combination_code.strip():

            query = query.filter(
                func.upper(func.trim(SubjectCombination.combination_code))
                == combination_code.strip().upper()
            )

        combinations = (
            query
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
                "government_id": combo.government_id
            }
            for combo in combinations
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