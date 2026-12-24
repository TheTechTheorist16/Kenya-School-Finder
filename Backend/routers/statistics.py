from fastapi import APIRouter

from database import SessionLocal
from models import School, SubjectCombination

router = APIRouter()


def get_subjects():

    db = SessionLocal()

    try:
        combinations = db.query(
            SubjectCombination.combination_name
        ).all()

        subjects = set()

        for combo in combinations:

            if combo.combination_name:

                for subject in combo.combination_name.split(","):

                    cleaned = subject.strip()
                    if cleaned:
                        subjects.add(cleaned)

        return sorted(subjects)

    finally:
        db.close()


@router.get("/statistics")
def get_statistics():

    db = SessionLocal()

    try:
        counties = (
            db.query(School.county)
            .filter(School.county.isnot(None))
            .filter(School.county != "")
            .distinct()
            .all()
        )

        clusters = (
            db.query(School.cluster)
            .filter(School.cluster.isnot(None))
            .filter(School.cluster != "")
            .distinct()
            .all()
        )

        statistics = {

            "schools":
                db.query(School).count(),

            "subject_combinations":
                db.query(SubjectCombination).count(),

            "counties":
                len({row[0].strip().upper() for row in counties if row[0] and row[0].strip()}),

            "clusters":
                len({row[0].strip().upper() for row in clusters if row[0] and row[0].strip()}),

            "subjects":
                len(get_subjects())

        }

        return statistics

    finally:
        db.close()