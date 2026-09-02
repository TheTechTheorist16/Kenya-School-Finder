import time
import requests
import urllib3

from database import SessionLocal
from models import School, SubjectCombination


# ============================================================
# SETTINGS
# ============================================================

BASE_URL = (
    "https://selection-placement.kemis.go.ke"
    "/api/open/schools-by-combination"
)

REQUEST_TIMEOUT = 60
MAX_RETRIES = 3
DELAY_BETWEEN_REQUESTS = 0.3


urllib3.disable_warnings(
    urllib3.exceptions.InsecureRequestWarning
)


# ============================================================
# DATABASE
# ============================================================

db = SessionLocal()


# ============================================================
# DOWNLOAD FUNCTION
# ============================================================

def get_schools_for_combination(government_id):

    for attempt in range(1, MAX_RETRIES + 1):

        try:

            response = requests.get(
                BASE_URL,
                params={
                    "subject_combination_id": government_id
                },
                timeout=REQUEST_TIMEOUT,
                verify=False
            )

            response.raise_for_status()

            data = response.json()

            return data.get("response", [])


        except Exception as e:

            print(
                f"      Attempt {attempt}/{MAX_RETRIES} failed: {e}"
            )

            if attempt < MAX_RETRIES:

                time.sleep(3 * attempt)

            else:

                print("      Giving up on this combination.")

                return None


# ============================================================
# LOAD COMBINATIONS
# ============================================================

combinations = (
    db.query(SubjectCombination)
    .filter(
        SubjectCombination.government_id.isnot(None)
    )
    .all()
)


print()
print("=" * 60)
print("KEMIS SCHOOL IMPORT")
print("=" * 60)
print(
    f"Subject combinations found: {len(combinations)}"
)
print("=" * 60)
print()


# ============================================================
# STATISTICS
# ============================================================

schools_created = 0
schools_existing = 0
relationships_created = 0
relationships_existing = 0

failed = []


# ============================================================
# PROCESS EACH COMBINATION
# ============================================================

for index, combination in enumerate(combinations, start=1):

    print(
        f"[{index}/{len(combinations)}] "
        f"{combination.government_id} - "
        f"{combination.combination_name}"
    )


    schools = get_schools_for_combination(
        combination.government_id
    )


    # --------------------------------------------------------
    # Request failed
    # --------------------------------------------------------

    if schools is None:

        failed.append(
            combination.government_id
        )

        continue


    # --------------------------------------------------------
    # No schools
    # --------------------------------------------------------

    if not schools:

        print("   No schools found.")

        continue


    print(
        f"   Schools returned: {len(schools)}"
    )


    # --------------------------------------------------------
    # Process schools
    # --------------------------------------------------------

    for data in schools:

        name = (
            data.get("senior_school_name") or ""
        ).strip()


        if not name:
            continue


        # ----------------------------------------------------
        # Find existing school
        #
        # Since this endpoint does not give us a school UUID,
        # use the normalized school name.
        # ----------------------------------------------------

        school = (
            db.query(School)
            .filter(
                School.name == name
            )
            .first()
        )


        # ----------------------------------------------------
        # Create school
        # ----------------------------------------------------

        if school is None:

            school = School(
                school_id=None,

                name=name,

                county=data.get(
                    "county"
                ),

                cluster=data.get(
                    "cluster"
                ),

                category=data.get(
                    "category"
                ),

                accommodation=data.get(
                    "accomodation_type"
                ),

                gender=data.get(
                    "gender"
                )
            )

            db.add(school)

            db.flush()

            schools_created += 1

        else:

            schools_existing += 1


        # ----------------------------------------------------
        # Add combination relationship
        # ----------------------------------------------------

        if combination not in school.combinations:

            school.combinations.append(
                combination
            )

            relationships_created += 1

        else:

            relationships_existing += 1


    # --------------------------------------------------------
    # Commit after every combination
    # --------------------------------------------------------

    db.commit()


    time.sleep(
        DELAY_BETWEEN_REQUESTS
    )


# ============================================================
# CLOSE DATABASE
# ============================================================

db.close()


# ============================================================
# FINAL RESULTS
# ============================================================

print()
print("=" * 60)
print("IMPORT COMPLETE")
print("=" * 60)

print(
    f"New schools created       : {schools_created}"
)

print(
    f"Existing schools found    : {schools_existing}"
)

print(
    f"New relationships created : {relationships_created}"
)

print(
    f"Existing relationships    : {relationships_existing}"
)

print(
    f"Failed combinations       : {len(failed)}"
)

if failed:

    print()
    print("Failed combination IDs:")

    for combination_id in failed:
        print(
            f"  - {combination_id}"
        )

print("=" * 60)