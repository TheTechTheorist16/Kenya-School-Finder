from database import engine, Base
from models import School, SubjectCombination, Career, CareerSkill

print("Updating database...")

Base.metadata.create_all(bind=engine)

print("Done!")
print("New/updated tables are now available.")