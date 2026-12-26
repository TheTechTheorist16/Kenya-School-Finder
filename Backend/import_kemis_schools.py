
import time
import re
import hashlib
import requests

from database import SessionLocal
from models import School, SubjectCombination, SchoolCombination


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

# Request up to 100 records per page.
PAGE_LIMIT = 100


# ============================================================
# NORMALIZATION
# ============================================================

def normalize(value):
    return re.sub(
        r"\s+",
        " ",
        str(value or "").strip()
    ).casefold()


def school_key(name, county):
    return (
        normalize(name),
        normalize(county)
    )


# ============================================================
# SCHOOL ID GENERATOR
# ============================================================

def generate_school_id(name, county, existing_ids):

    key = school_key(name, county)

    slug = re.sub(
        r"[^a-z0-9]+",
        "-",
        normalize(name)
    ).strip("-")[:60]

    identity = f"{key[0]}|{key[1]}"

    hash_part = hashlib.sha256(
        identity.encode("utf-8")
    ).hexdigest()[:12]

    candidate = f"{slug}-{hash_part}"

    if candidate not in existing_ids:
        return candidate

    counter = 1

    while True:

        extra_hash = hashlib.sha256(
            f"{identity}|{counter}".encode("utf-8")
        ).hexdigest()[:16]

        candidate = f"{slug}-{extra_hash}"

        if candidate not in existing_ids:
            return candidate

        counter += 1


# ============================================================
# DOWNLOAD ALL PAGES
# ============================================================

def get_schools_for_combination(government_id):

    all_schools = []
    seen_records = set()

    page = 1

    while True:

        schools = None

        for attempt in range(1, MAX_RETRIES + 1):

            try:

                response = requests.get(
                    BASE_URL,
                    params={
                        "subject_combination_id": government_id,
                        "page": page,
                        "limit": PAGE_LIMIT
                    },
                    headers={
                        "User-Agent": "Mozilla/5.0"
                    },
                    timeout=REQUEST_TIMEOUT
                )

                response.raise_for_status()

                data = response.json()

                if not isinstance(data, dict):
                    raise ValueError("Invalid API response")

                if data.get("success") is False:
                    raise ValueError(
                        data.get("message", "KEMIS request unsuccessful")
                    )

                schools = data.get("response")

                if not isinstance(schools, list):
                    raise ValueError(
                        "Expected a list in response"
                    )

                break

            except Exception as error:

                print(
                    f"      Page {page}, attempt "
                    f"{attempt}/{MAX_RETRIES} failed: {error}"
                )

                if attempt < MAX_RETRIES:
                    time.sleep(3 * attempt)

                else:
                    print("      Pagination stopped due to request failure.")
                    return None

        if not schools:
            break

        # Detect duplicate pages or repeated records.
        new_records = []

        for school in schools:

            if not isinstance(school, dict):
                continue

            identity = (
                normalize(school.get("senior_school_name")),
                normalize(school.get("county"))
            )

            if identity in seen_records:
                continue

            seen_records.add(identity)
            new_records.append(school)

        all_schools.extend(new_records)

        print(
            f"      Page {page}: {len(schools)} returned, "
            f"{len(new_records)} new"
        )

        # A repeated page can indicate that the API ignored
        # the pagination parameters.
        if not new_records and schools:
            print(
                "      WARNING: No new schools on this page. "
                "Stopping to prevent an infinite loop."
            )
            break

        if len(schools) < PAGE_LIMIT:
            break

        page += 1

        time.sleep(DELAY_BETWEEN_REQUESTS)

    return all_schools


# ============================================================
# MAIN IMPORT
# ============================================================

def main():

    db = SessionLocal()

    try:

        combinations = (
            db.query(SubjectCombination)
            .filter(
                SubjectCombination.government_id.isnot(None)
            )
            .all()
        )

        # ----------------------------------------------------
        # Existing school index
        # ----------------------------------------------------

        all_schools = db.query(School).all()

        school_map = {}
        existing_ids = {}

        for school in all_schools:

            key = school_key(
                school.name,
                school.county
            )

            school_map.setdefault(key, school)

            if school.school_id:
                existing_ids[school.school_id] = school

        # ----------------------------------------------------
        # Existing relationship index
        # ----------------------------------------------------

        existing_relationships = {
            (
                relationship.school_id,
                relationship.government_id
            )
            for relationship in db.query(
                SchoolCombination
            ).all()
        }

        # ----------------------------------------------------
        # Statistics
        # ----------------------------------------------------

        schools_created = 0
        schools_existing = 0

        relationships_created = 0
        relationships_existing = 0

        skipped_records = 0
        failed = []

        print()
        print("=" * 65)
        print("KEMIS SCHOOL IMPORT")
        print("=" * 65)

        print(f"Subject combinations: {len(combinations):,}")
        print(f"Existing schools: {len(all_schools):,}")
        print(f"Page limit: {PAGE_LIMIT}")

        print("=" * 65)

        # ----------------------------------------------------
        # Process combinations
        # ----------------------------------------------------

        for index, combination in enumerate(
            combinations,
            start=1
        ):

            government_id = combination.government_id

            print()
            print(
                f"[{index}/{len(combinations)}] "
                f"{government_id} - "
                f"{combination.combination_name}"
            )

            schools = get_schools_for_combination(
                government_id
            )

            if schools is None:

                failed.append(government_id)
                continue

            print(
                f"   Total unique schools retrieved: {len(schools):,}"
            )

            local_schools_created = 0
            local_schools_existing = 0

            local_relationships_created = 0
            local_relationships_existing = 0

            local_skipped = 0

            # ------------------------------------------------
            # Process retrieved schools
            # ------------------------------------------------

            for data in schools:

                if not isinstance(data, dict):
                    local_skipped += 1
                    continue

                name = (
                    data.get("senior_school_name") or ""
                ).strip()

                county = (
                    data.get("county") or ""
                ).strip()

                if not name:
                    local_skipped += 1
                    continue

                key = school_key(name, county)

                # --------------------------------------------
                # Find or create school
                # --------------------------------------------

                school = school_map.get(key)

                if school is None:

                    school_id = generate_school_id(
                        name,
                        county,
                        existing_ids
                    )

                    school = School(
                        school_id=school_id,
                        name=name,
                        county=county or None,
                        cluster=data.get("cluster"),
                        category=data.get("category"),
                        accommodation=data.get("accomodation_type"),
                        gender=data.get("gender")
                    )

                    db.add(school)
                    db.flush()

                    school_map[key] = school
                    existing_ids[school_id] = school

                    local_schools_created += 1

                else:

                    local_schools_existing += 1

                    if not school.school_id:

                        school.school_id = generate_school_id(
                            name,
                            county,
                            existing_ids
                        )

                        existing_ids[school.school_id] = school

                    # Only fill missing school-level information.
                    # Relationship classifications remain separate.

                    if not school.county and county:
                        school.county = county

                    if not school.cluster and data.get("cluster"):
                        school.cluster = data["cluster"]

                    if not school.category and data.get("category"):
                        school.category = data["category"]

                    if (
                        not school.accommodation
                        and data.get("accomodation_type")
                    ):
                        school.accommodation = data["accomodation_type"]

                    if not school.gender and data.get("gender"):
                        school.gender = data["gender"]

                # --------------------------------------------
                # Check relationship
                # --------------------------------------------

                relationship_key = (
                    school.school_id,
                    government_id
                )

                if relationship_key in existing_relationships:

                    local_relationships_existing += 1
                    continue

                # --------------------------------------------
                # Create relationship
                # --------------------------------------------

                relationship = SchoolCombination(
                    school_id=school.school_id,
                    government_id=government_id,
                    cluster=data.get("cluster"),
                    category=data.get("category"),
                    gender=data.get("gender"),
                    accommodation=data.get("accomodation_type")
                )

                db.add(relationship)

                existing_relationships.add(relationship_key)

                local_relationships_created += 1

            # ------------------------------------------------
            # Commit after each combination
            # ------------------------------------------------

            try:

                db.commit()

            except Exception:

                db.rollback()

                raise

            schools_created += local_schools_created
            schools_existing += local_schools_existing

            relationships_created += local_relationships_created
            relationships_existing += local_relationships_existing

            skipped_records += local_skipped

            print(
                f"   New schools: {local_schools_created:,} | "
                f"Existing schools: {local_schools_existing:,}"
            )

            print(
                f"   New relationships: "
                f"{local_relationships_created:,} | "
                f"Existing relationships: "
                f"{local_relationships_existing:,}"
            )

        # ----------------------------------------------------
        # Final report
        # ----------------------------------------------------

        print()
        print("=" * 65)
        print("IMPORT COMPLETE")
        print("=" * 65)

        print(f"New schools created       : {schools_created:,}")
        print(f"Existing schools found    : {schools_existing:,}")

        print(
            f"New relationships created : "
            f"{relationships_created:,}"
        )

        print(
            f"Existing relationships   : "
            f"{relationships_existing:,}"
        )

        print(f"Skipped records           : {skipped_records:,}")
        print(f"Failed combinations       : {len(failed):,}")

        if failed:

            print()
            print("Failed combination IDs:")

            for combination_id in failed:
                print(f"  - {combination_id}")

        print("=" * 65)

    finally:

        db.close()


if __name__ == "__main__":
    main()
