from database import SessionLocal
from models import School

db = SessionLocal()

try:
    db.query(School).filter(
        School.county == "HOMABAY"
    ).update(
        {School.county: "HOMA BAY"},
        synchronize_session=False
    )

    db.query(School).filter(
        School.county == "MURANGA"
    ).update(
        {School.county: "MURANG'A"},
        synchronize_session=False
    )

    db.commit()

    print("County names normalized successfully.")

finally:
    db.close()