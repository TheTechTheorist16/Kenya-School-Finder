from fastapi import APIRouter

from database import SessionLocal
from models import (
    School,
    SubjectCombination,
    SchoolCombination
)


router = APIRouter()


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

        return [
            county[0]
            for county in counties
            if county[0]
        ]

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

        return [
            region[0]
            for region in regions
            if region[0]
        ]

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

        return [
            cluster[0]
            for cluster in clusters
            if cluster[0]
        ]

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

        sub_counties = (
            db.query(
                School.sub_county
            )
            .filter(
                School.county == county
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

        return [
            sub[0]
            for sub in sub_counties
            if sub[0]
        ]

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

        return [
            gender[0]
            for gender in genders
            if gender[0]
        ]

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

        return [
            item[0]
            for item in accommodations
            if item[0]
        ]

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

        return [
            item[0]
            for item in institution_types
            if item[0]
        ]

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

        return [
            item[0]
            for item in categories
            if item[0]
        ]

    finally:

        db.close()


# ============================================================
# PATHWAYS
# ============================================================

@router.get("/pathways")
def get_pathways():

    db = SessionLocal()

    try:

        pathways = (
            db.query(
                SubjectCombination.pathway
            )
            .filter(
                SubjectCombination.pathway.isnot(None)
            )
            .filter(
                SubjectCombination.pathway != ""
            )
            .distinct()
            .order_by(
                SubjectCombination.pathway
            )
            .all()
        )

        return [
            pathway[0]
            for pathway in pathways
            if pathway[0]
        ]

    finally:

        db.close()


# ============================================================
# TRACKS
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

        return [
            track[0]
            for track in tracks
            if track[0]
        ]

    finally:

        db.close()