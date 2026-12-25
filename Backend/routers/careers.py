import json
import hmac
import os
from typing import Optional

from fastapi import APIRouter, Depends, Header, HTTPException, Query
from sqlalchemy import or_
from sqlalchemy.orm import Session
from pydantic import BaseModel

from database import SessionLocal
from models import Career


router = APIRouter(
    prefix="/careers",
    tags=["Careers"]
)

CAREER_ADMIN_TOKEN = os.environ.get("CAREER_ADMIN_TOKEN", "").strip()


def authorize_career_write(provided_token: Optional[str], expected_token: str) -> None:
    if not expected_token:
        raise HTTPException(
            status_code=503,
            detail="Career creation is disabled until an administrator token is configured.",
        )
    if not provided_token or not hmac.compare_digest(provided_token, expected_token):
        raise HTTPException(status_code=403, detail="Not authorized to create career records.")


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def _serialize_career(career: Career) -> dict:
    aliases = []
    if career.aliases:
        try:
            parsed = json.loads(career.aliases)
            if isinstance(parsed, list):
                aliases = parsed
            else:
                aliases = [str(parsed)]
        except (TypeError, ValueError):
            aliases = [item.strip() for item in career.aliases.split(",") if item.strip()]

    return {
        "id": career.id,
        "name": career.name,
        "category": career.category,
        "pathway": career.pathway,
        "track": career.track,
        "aliases": aliases,
        "description": career.description,
        "education_level": career.education_level,
        "work_environment": career.work_environment,
        "fun_fact": career.fun_fact,
        "source_url": career.source_url,
        "last_verified": career.last_verified.isoformat() if career.last_verified else None,
    }


class CareerCreate(BaseModel):
    name: str
    category: str
    pathway: str | None = None
    track: str | None = None
    description: str | None = None
    education_level: str | None = None
    work_environment: str | None = None
    fun_fact: str | None = None
    source_url: str | None = None


@router.get("/")
def get_careers(
    q: Optional[str] = Query(default=None),
    pathway: Optional[str] = Query(default=None),
    track: Optional[str] = Query(default=None),
    category: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
):
    query = db.query(Career)

    if q and q.strip():
        term = f"%{q.strip()}%"
        query = query.filter(
            or_(
                Career.name.ilike(term),
                Career.aliases.ilike(term),
                Career.description.ilike(term),
            )
        )

    if pathway and pathway.strip():
        query = query.filter(Career.pathway.ilike(f"%{pathway.strip()}%"))

    if track and track.strip():
        query = query.filter(Career.track.ilike(f"%{track.strip()}%"))

    if category and category.strip():
        query = query.filter(Career.category.ilike(f"%{category.strip()}%"))

    careers = query.order_by(Career.name).all()
    return [_serialize_career(c) for c in careers]


@router.get("/{career_id}")
def get_career(
    career_id: int,
    db: Session = Depends(get_db)
):
    career = db.query(Career).filter(
        Career.id == career_id
    ).first()

    if not career:
        raise HTTPException(
            status_code=404,
            detail="Career not found"
        )

    return _serialize_career(career)


@router.post("/")
def create_career(
    career_data: CareerCreate,
    x_admin_token: Optional[str] = Header(default=None),
    db: Session = Depends(get_db)
):
    authorize_career_write(x_admin_token, CAREER_ADMIN_TOKEN)

    career = Career(
        name=career_data.name,
        category=career_data.category,
        pathway=career_data.pathway,
        track=career_data.track,
        description=career_data.description,
        education_level=career_data.education_level,
        work_environment=career_data.work_environment,
        fun_fact=career_data.fun_fact,
        source_url=career_data.source_url
    )

    db.add(career)
    db.commit()
    db.refresh(career)

    return _serialize_career(career)
