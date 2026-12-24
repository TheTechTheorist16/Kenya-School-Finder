from fastapi import APIRouter, Query, HTTPException
from sqlalchemy import func
from database import SessionLocal
from models import SubjectCombination

router = APIRouter()


@router.get("/tracks")
def get_tracks(pathway: str = Query(...)):

    db = SessionLocal()

    try:
        tracks = (
            db.query(SubjectCombination.track)
            .filter(
                func.upper(func.trim(SubjectCombination.pathway))
                == pathway.strip().upper()
            )
            .distinct()
            .order_by(SubjectCombination.track)
            .all()
        )

        return sorted({track[0].strip() for track in tracks if track[0] and track[0].strip()})

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )

    finally:
        db.close()