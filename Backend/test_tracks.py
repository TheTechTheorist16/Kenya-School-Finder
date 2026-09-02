from database import SessionLocal
from models import School, SubjectCombination, SchoolCombination


db = SessionLocal()


print("=" * 70)
print("DATABASE TEST")
print("=" * 70)


# ============================================================
# BASIC COUNTS
# ============================================================

school_count = db.query(School).count()

combination_count = db.query(
    SubjectCombination
).count()

relationship_count = db.query(
    SchoolCombination
).count()


print()
print("TOTALS")
print("-" * 70)

print(f"Schools              : {school_count:,}")
print(f"Combinations         : {combination_count:,}")
print(f"Relationships        : {relationship_count:,}")


# ============================================================
# FIND ST2053
# ============================================================

print()
print("=" * 70)
print("TESTING ST2053")
print("=" * 70)


combination = db.query(
    SubjectCombination
).filter(
    SubjectCombination.combination_code
    == "ST2053"
).first()


if not combination:

    print("ST2053 NOT FOUND")

else:

    print()
    print(f"Code : {combination.combination_code}")
    print(f"Name : {combination.combination_name}")
    print(f"UUID : {combination.government_id}")

    schools = db.query(
        School
    ).join(
        SchoolCombination
    ).filter(
        SchoolCombination.government_id
        == combination.government_id
    ).all()


    print()
    print(
        f"Schools offering ST2053: "
        f"{len(schools):,}"
    )


    print()
    print("FIRST 10 SCHOOLS")
    print("-" * 70)


    for school in schools[:10]:

        print(
            f"{school.name} | "
            f"{school.county}"
        )


# ============================================================
# TEST ONE SCHOOL
# ============================================================

print()
print("=" * 70)
print("TESTING SCHOOL → COMBINATIONS")
print("=" * 70)


school = db.query(
    School
).filter(
    School.name.ilike("%NDURA MIXED SEC%")
).first()


if not school:

    print("NDURA MIXED SEC NOT FOUND")

else:

    print()
    print(f"School: {school.name}")
    print(f"County: {school.county}")

    relationships = db.query(
        SchoolCombination
    ).filter(
        SchoolCombination.school_id
        == school.school_id
    ).all()


    print(
        f"Combinations offered: "
        f"{len(relationships):,}"
    )


    print()
    print("FIRST 10 COMBINATIONS")
    print("-" * 70)


    for relationship in relationships[:10]:

        combo = db.query(
            SubjectCombination
        ).filter(
            SubjectCombination.government_id
            == relationship.government_id
        ).first()


        if combo:

            print(
                f"{combo.combination_code} | "
                f"{combo.combination_name}"
            )


# ============================================================
# CLOSE
# ============================================================

db.close()


print()
print("=" * 70)
print("TEST COMPLETE")
print("=" * 70)