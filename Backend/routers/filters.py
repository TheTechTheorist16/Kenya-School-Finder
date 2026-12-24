from fastapi import APIRouter
from sqlalchemy import func

from database import SessionLocal
from models import (
    School,
    SubjectCombination,
    SchoolCombination
)


router = APIRouter()


def _clean_distinct(rows):
    return sorted({row[0].strip() for row in rows if row[0] and row[0].strip()})


def _normalize_county_variants(county: str) -> list[str]:
    normalized = " ".join(county.strip().upper().split())
    variants = {normalized}
    if normalized in {"HOMA BAY", "HOMABAY"}:
        variants.update({"HOMA BAY", "HOMABAY"})
    elif normalized in {"MURANG'A", "MURANGA"}:
        variants.update({"MURANG'A", "MURANGA"})
    return list(variants)


# ============================================================
# COUNTIES
# ============================================================

@router.get("/counties")
def get_counties():

    db = SessionLocal()

    try:

        counties = (
            db.query(School.county)
            .filter(
                School.county.isnot(None)
            )
            .distinct()
            .order_by(
                School.county
            )
            .all()
        )

        return _clean_distinct(counties)

    finally:

        db.close()


# ============================================================
# REGIONS
# ============================================================

@router.get("/regions")
def get_regions():

    db = SessionLocal()

    try:

        regions = (
            db.query(School.region)
            .filter(
                School.region.isnot(None)
            )
            .distinct()
            .order_by(
                School.region
            )
            .all()
        )

        return _clean_distinct(regions)

    finally:

        db.close()


# ============================================================
# CLUSTERS
# ============================================================

@router.get("/clusters")
def get_clusters():

    db = SessionLocal()

    try:

        clusters = (
            db.query(
                SchoolCombination.cluster
            )
            .filter(
                SchoolCombination.cluster.isnot(None)
            )
            .distinct()
            .order_by(
                SchoolCombination.cluster
            )
            .all()
        )

        return _clean_distinct(clusters)

    finally:

        db.close()


# ============================================================
# SUB COUNTIES
# ============================================================

@router.get("/sub-counties")
def get_sub_counties(
    county: str
):

    db = SessionLocal()

    try:

        variants = _normalize_county_variants(county)

        sub_counties = (
            db.query(
                School.sub_county
            )
            .filter(
                func.upper(func.trim(School.county)).in_(variants)
            )
            .filter(
                School.sub_county.isnot(None)
            )
            .distinct()
            .order_by(
                School.sub_county
            )
            .all()
        )

        return _clean_distinct(sub_counties)

    finally:

        db.close()


# ============================================================
# GENDERS
# ============================================================

@router.get("/genders")
def get_genders():

    db = SessionLocal()

    try:

        genders = (
            db.query(
                SchoolCombination.gender
            )
            .filter(
                SchoolCombination.gender.isnot(None)
            )
            .distinct()
            .order_by(
                SchoolCombination.gender
            )
            .all()
        )

        return _clean_distinct(genders)

    finally:

        db.close()


# ============================================================
# ACCOMMODATION
# ============================================================

@router.get("/accommodations")
def get_accommodations():

    db = SessionLocal()

    try:

        accommodations = (
            db.query(
                SchoolCombination.accommodation
            )
            .filter(
                SchoolCombination.accommodation.isnot(None)
            )
            .distinct()
            .order_by(
                SchoolCombination.accommodation
            )
            .all()
        )

        return _clean_distinct(accommodations)

    finally:

        db.close()


# ============================================================
# INSTITUTION TYPES
# ============================================================

@router.get("/institution-types")
def get_institution_types():

    db = SessionLocal()

    try:

        institution_types = (
            db.query(
                School.institution_type
            )
            .filter(
                School.institution_type.isnot(None)
            )
            .distinct()
            .order_by(
                School.institution_type
            )
            .all()
        )

        return _clean_distinct(institution_types)

    finally:

        db.close()


# ============================================================
# CATEGORIES
# ============================================================

@router.get("/categories")
def get_categories():

    db = SessionLocal()

    try:

        categories = (
            db.query(
                SchoolCombination.category
            )
            .filter(
                SchoolCombination.category.isnot(None)
            )
            .distinct()
            .order_by(
                SchoolCombination.category
            )
            .all()
        )

        return _clean_distinct(categories)

    finally:

        db.close()


# ============================================================
# TRACKS
# (/pathways is registered in routers/pathways.py)
# ============================================================

@router.get("/filter-tracks")
def get_filter_tracks():

    db = SessionLocal()

    try:

        tracks = (
            db.query(
                SubjectCombination.track
            )
            .filter(
                SubjectCombination.track.isnot(None)
            )
            .filter(
                SubjectCombination.track != ""
            )
            .distinct()
            .order_by(
                SubjectCombination.track
            )
            .all()
        )

        return _clean_distinct(tracks)

    finally:

        db.close()