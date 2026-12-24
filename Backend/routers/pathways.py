from fastapi import APIRouter
from database import SessionLocal
from models import SubjectCombination

router = APIRouter()


@router.get("/pathways")
def get_pathways():

    db = SessionLocal()

    try:
        pathways = (
            db.query(SubjectCombination.pathway)
            .filter(SubjectCombination.pathway.isnot(None))
            .filter(SubjectCombination.pathway != "")
            .distinct()
            .order_by(SubjectCombination.pathway)
            .all()
        )

        return sorted({p[0].strip() for p in pathways if p[0] and p[0].strip()})

    finally:
        db.close()