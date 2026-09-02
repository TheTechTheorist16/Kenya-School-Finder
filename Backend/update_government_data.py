import json
import uuid

from database import Base, engine, SessionLocal
from models import School, SubjectCombination, SchoolCombination


# ============================================================
# CONFIG
# ============================================================

COMBINATIONS_FILE = "subject_combinations.json"
RELATIONSHIPS_FILE = "school_combinations.json"


# ============================================================
# CREATE DATABASE TABLES
# ============================================================

print("=" * 70)
print("CREATING DATABASE")
print("=" * 70)

Base.metadata.create_all(bind=engine)

print("Database tables created.\n")


# ============================================================
# LOAD JSON DATA
# ============================================================

print("=" * 70)
print("LOADING JSON DATA")
print("=" * 70)

with open(
    COMBINATIONS_FILE,
    "r",
    encoding="utf-8"
) as f:
    combinations = json.load(f)


with open(
    RELATIONSHIPS_FILE,
    "r",
    encoding="utf-8"
) as f:
    relationships = json.load(f)


print(
    f"Subject combinations loaded: {len(combinations)}"
)

print(
    f"School relationships loaded: {len(relationships)}"
)

print()


# ============================================================
# DATABASE SESSION
# ============================================================

db = SessionLocal()


try:

    # ========================================================
    # STEP 1
    # IMPORT SUBJECT COMBINATIONS
    # ========================================================

    print("=" * 70)
    print("STEP 1: IMPORTING SUBJECT COMBINATIONS")
    print("=" * 70)

    combination_map = {}

    combination_count = 0


    for combination in combinations:

        government_id = combination[
            "government_id"
        ]

        # ----------------------------------------------------
        # Check if combination already exists
        # ----------------------------------------------------

        existing = db.query(
            SubjectCombination
        ).filter(
            SubjectCombination.government_id
            == government_id
        ).first()


        if existing:

            combination_map[
                government_id
            ] = existing

            continue


        # ----------------------------------------------------
        # Create combination
        # ----------------------------------------------------

        new_combination = SubjectCombination(

            government_id=government_id,

            pathway=combination.get(
                "pathway"
            ),

            track=combination.get(
                "track"
            ),

            combination_code=combination.get(
                "combination_code"
            ),

            combination_name=combination.get(
                "combination_name"
            )
        )


        db.add(new_combination)


        combination_map[
            government_id
        ] = new_combination


        combination_count += 1


        if combination_count % 50 == 0:

            db.commit()

            print(
                f"   {combination_count} combinations imported..."
            )


    db.commit()


    print()
    print(
        f"Imported {combination_count} new combinations."
    )


    # ========================================================
    # STEP 2
    # IMPORT SCHOOLS + RELATIONSHIPS
    # ========================================================

    print()
    print("=" * 70)
    print("STEP 2: IMPORTING SCHOOLS")
    print("=" * 70)


    school_map = {}

    relationship_count = 0

    new_school_count = 0

    skipped_relationships = 0


    for index, record in enumerate(
        relationships,
        start=1
    ):

        school_name = (
            record.get("school_name") or ""
        ).strip()

        county = (
            record.get("county") or ""
        ).strip()


        government_id = record.get(
            "government_id"
        )


        # ----------------------------------------------------
        # Ignore broken records
        # ----------------------------------------------------

        if not school_name:

            skipped_relationships += 1

            continue


        if not government_id:

            skipped_relationships += 1

            continue


        # ----------------------------------------------------
        # Create stable key
        #
        # Same school + same county = same school
        # ----------------------------------------------------

        school_key = (
            school_name.upper(),
            county.upper()
        )


        # ----------------------------------------------------
        # FIND / CREATE SCHOOL
        # ----------------------------------------------------

        if school_key not in school_map:

            # Generate deterministic UUID
            school_id = str(
                uuid.uuid5(
                    uuid.NAMESPACE_URL,
                    f"KEMIS:{school_name.upper()}:{county.upper()}"
                )
            )


            # Check database too
            school = db.query(
                School
            ).filter(
                School.school_id
                == school_id
            ).first()


            if not school:

                school = School(

                    school_id=school_id,

                    name=school_name,

                    county=county,

                    # These aren't provided by this
                    # KEMIS endpoint
                    region=None,

                    sub_county=None,

                    knec_code=None,

                    institution_type=None,

                    # We keep these as the general
                    # school information we received
                    cluster=record.get(
                        "cluster"
                    ),

                    category=record.get(
                        "category"
                    ),

                    disability_type=None,

                    accommodation=record.get(
                        "accommodation"
                    ),

                    gender=record.get(
                        "gender"
                    )
                )


                db.add(school)

                new_school_count += 1


            school_map[
                school_key
            ] = school


        else:

            school = school_map[
                school_key
            ]


        # ----------------------------------------------------
        # FIND COMBINATION
        # ----------------------------------------------------

        combination = combination_map.get(
            government_id
        )


        if not combination:

            print(
                f"WARNING: Combination not found: "
                f"{government_id}"
            )

            skipped_relationships += 1

            continue


        # ----------------------------------------------------
        # CHECK DUPLICATE RELATIONSHIP
        # ----------------------------------------------------

        existing_relationship = db.query(
            SchoolCombination
        ).filter(
            SchoolCombination.school_id
            == school.school_id,

            SchoolCombination.government_id
            == government_id
        ).first()


        if existing_relationship:

            continue


        # ----------------------------------------------------
        # CREATE RELATIONSHIP
        # ----------------------------------------------------

        school_combination = SchoolCombination(

            school_id=school.school_id,

            government_id=government_id,

            cluster=record.get(
                "cluster"
            ),

            category=record.get(
                "category"
            ),

            gender=record.get(
                "gender"
            ),

            accommodation=record.get(
                "accommodation"
            )
        )


        db.add(
            school_combination
        )


        relationship_count += 1


        # ----------------------------------------------------
        # PERIODIC COMMIT
        # ----------------------------------------------------

        if relationship_count % 500 == 0:

            db.commit()

            print(
                f"   Relationships: "
                f"{relationship_count:,} | "
                f"Schools: "
                f"{new_school_count:,}"
            )


    db.commit()


    # ========================================================
    # FINAL RESULTS
    # ========================================================

    print()
    print("=" * 70)
    print("IMPORT COMPLETE")
    print("=" * 70)

    print(
        f"Subject combinations : "
        f"{len(combination_map):,}"
    )

    print(
        f"New schools          : "
        f"{new_school_count:,}"
    )

    print(
        f"Relationships         : "
        f"{relationship_count:,}"
    )

    print(
        f"Skipped records       : "
        f"{skipped_relationships:,}"
    )

    print("=" * 70)


finally:

    db.close()