from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel

from database import SessionLocal
from models import Career


router = APIRouter(
    prefix="/careers",
    tags=["Careers"]
)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


class CareerCreate(BaseModel):
    name: str
    category: str
    pathway: str | None = None
    description: str | None = None
    education_level: str | None = None
    work_environment: str | None = None
    fun_fact: str | None = None
    source_url: str | None = None


@router.get("/")
def get_careers(db: Session = Depends(get_db)):
    return db.query(Career).all()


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

    return career


@router.post("/")
def create_career(
    career_data: CareerCreate,
    db: Session = Depends(get_db)
):
    career = Career(
        name=career_data.name,
        category=career_data.category,
        pathway=career_data.pathway,
        description=career_data.description,
        education_level=career_data.education_level,
        work_environment=career_data.work_environment,
        fun_fact=career_data.fun_fact,
        source_url=career_data.source_url
    )

    db.add(career)
    db.commit()
    db.refresh(career)

    return career