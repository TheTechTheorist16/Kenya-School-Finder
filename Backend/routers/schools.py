from typing import Optional

from fastapi import APIRouter, HTTPException, Query
from sqlalchemy import func
from sqlalchemy.orm import joinedload

from database import SessionLocal
from models import (
    School,
    SubjectCombination,
    SchoolCombination
)
from services.school_stats import get_school_stats


router = APIRouter()


# ============================================================
# GET SCHOOLS
# ============================================================

@router.get("/schools")
def get_schools(
    limit: int = Query(default=20, ge=1, le=500),
    offset: int = Query(default=0, ge=0),
):

    db = SessionLocal()

    try:

        schools = (
            db.query(School)
            .offset(offset)
            .limit(limit)
            .all()
        )

        return [

            {
                "school_id": school.school_id,
                "name": school.name,
                "region": school.region,
                "county": school.county,
                "sub_county": school.sub_county,
                "cluster": school.cluster,
                "gender": school.gender,
                "accommodation": school.accommodation,
                "institution_type": school.institution_type,
                "category": school.category,
                "disability_type": school.disability_type
            }

            for school in schools

        ]

    finally:

        db.close()


# ============================================================
# GET SCHOOLS BY SUBJECT COMBINATION
# Registered before /schools/{school_id} so FastAPI does not
# treat "by-combination" as a school_id path parameter.
# ============================================================

@router.get("/schools/by-combination")
def get_schools_by_combination(
    code: str,
    limit: Optional[int] = Query(default=None, ge=1, le=1000),
):

    db = SessionLocal()

    try:
        cleaned_code = code.strip().upper()
        if not cleaned_code:
            return []

        query = (

            db.query(SchoolCombination)

            .join(
                SchoolCombination.school
            )

            .join(
                SchoolCombination.combination
            )

            .filter(
                func.upper(func.trim(SubjectCombination.combination_code))
                == cleaned_code
            )

        )

        if limit is not None:
            query = query.limit(limit)

        relationships = query.all()


        return [

            {
                "school_id":
                    relationship.school.school_id,

                "name":
                    relationship.school.name,

                "region":
                    relationship.school.region,

                "county":
                    relationship.school.county,

                "sub_county":
                    relationship.school.sub_county,

                # IMPORTANT:
                # These come from the relationship,
                # because they describe the school
                # for this particular combination.

                "cluster":
                    relationship.cluster,

                "gender":
                    relationship.gender,

                "accommodation":
                    relationship.accommodation,

                "category":
                    relationship.category
            }

            for relationship in relationships

        ]

    finally:

        db.close()


# ============================================================
# GET SCHOOL BY ID
# ============================================================

@router.get("/schools/{school_id}")
def get_school(school_id: str):

    db = SessionLocal()

    try:

        school = (
            db.query(School)
            .options(
                joinedload(
                    School.combinations
                ).joinedload(
                    SchoolCombination.combination
                )
            )
            .filter(
                School.school_id == school_id
            )
            .first()
        )

        if not school:

            raise HTTPException(
                status_code=404,
                detail="School not found"
            )


        return {

            "school_id": school.school_id,
            "name": school.name,
            "region": school.region,
            "county": school.county,
            "sub_county": school.sub_county,
            "cluster": school.cluster,
            "gender": school.gender,
            "accommodation": school.accommodation,
            "institution_type": school.institution_type,
            "category": school.category,
            "disability_type": school.disability_type,

            "stats": get_school_stats(school),

            "combinations": [

                {
                    "government_id":
                        relationship.combination.government_id,

                    "code":
                        relationship.combination.combination_code,

                    "name":
                        relationship.combination.combination_name,

                    "pathway":
                        relationship.combination.pathway,

                    "track":
                        relationship.combination.track,

                    "cluster":
                        relationship.cluster,

                    "category":
                        relationship.category,

                    "gender":
                        relationship.gender,

                    "accommodation":
                        relationship.accommodation
                }

                for relationship
                in school.combinations

                if relationship.combination
            ]
        }

    finally:

        db.close()


# ============================================================
# SCHOOL SEARCH
# ============================================================

@router.get("/school-search")
def school_search(
    q: str,
    limit: int = Query(default=20, ge=1, le=200),
):

    db = SessionLocal()

    try:

        schools = (

            db.query(School)

            .filter(
                School.name.ilike(
                    f"%{q.strip()}%"
                )
            )

            .order_by(
                School.name
            )

            .limit(limit)

            .all()

        )


        return [

            {
                "school_id": school.school_id,
                "name": school.name,
                "county": school.county,
                "sub_county": school.sub_county,
                "cluster": school.cluster,
                "gender": school.gender,
                "accommodation": school.accommodation,
                "category": school.category
            }

            for school in schools

        ]

    finally:

        db.close()