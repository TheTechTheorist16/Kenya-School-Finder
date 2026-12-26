
"""
Read-only KEMIS vs local database audit.

Features:
- Reads the actual KEMIS API response field: "response".
- Retries temporary network failures.
- Uses separate connection and read timeouts.
- Checks pagination against KEMIS's reported total.
- Compares normalized school name and county.
- Never modifies the database.
"""

import re
import time

import requests

from database import SessionLocal
from models import School, SchoolCombination


# ============================================================
# CONFIGURATION
# ============================================================

API_URL = (
    "https://selection-placement.kemis.go.ke"
    "/api/open/schools-by-combination"
)

PAGE_SIZE = 100

CONNECT_TIMEOUT = 30
READ_TIMEOUT = 120

MAX_RETRIES = 6
RETRY_DELAY = 2
MAX_RETRY_DELAY = 30

MAX_DISPLAY = 30

COMBINATIONS = {
    "Biology,Chemistry,Physics":
        "cd41853d-45a1-4274-b6bf-5ccff544b080",

    "Business Studies,Geography,History & Citizenship":
        "72408fc3-0cf1-4928-882d-14e551bfe8c0",
}


# ============================================================
# NORMALIZATION
# ============================================================

def normalize(value):
    return re.sub(
        r"\s+",
        " ",
        str(value or "").strip()
    ).casefold()


def make_key(name, county):
    return (
        normalize(name),
        normalize(county)
    )


# ============================================================
# HTTP REQUEST WITH RETRIES
# ============================================================

def request_page(http, government_id, page):

    params = {
        "subject_combination_id": government_id,
        "page": page,
        "limit": PAGE_SIZE,
    }

    for attempt in range(1, MAX_RETRIES + 1):

        try:
            response = http.get(
                API_URL,
                params=params,
                headers={
                    "User-Agent": "KenyaSchoolFinder-Audit/1.0",
                    "Accept": "application/json",
                },
                timeout=(
                    CONNECT_TIMEOUT,
                    READ_TIMEOUT
                ),
            )

            response.raise_for_status()
            return response

        except requests.RequestException as error:

            # Do not retry ordinary client errors such as 400 or 404.
            if (
                isinstance(error, requests.HTTPError)
                and error.response is not None
                and error.response.status_code < 500
                and error.response.status_code != 429
            ):
                raise

            if attempt == MAX_RETRIES:
                raise RuntimeError(
                    f"Page {page} failed after "
                    f"{MAX_RETRIES} attempts: {error}"
                ) from error

            delay = min(
                RETRY_DELAY * (2 ** (attempt - 1)),
                MAX_RETRY_DELAY
            )

            print(
                f"  Network error on page {page}: {error}"
            )

            print(
                f"  Retry {attempt}/{MAX_RETRIES - 1} "
                f"in {delay} seconds..."
            )

            # Reset the connection in case the previous
            # connection became stale.
            http.close()
            http.__init__()

            time.sleep(delay)


# ============================================================
# FETCH KEMIS DATA
# ============================================================

def fetch_kemis_schools(government_id):

    schools = {}

    raw_count = 0
    skipped_count = 0
    expected_total = None
    page = 1

    http = requests.Session()

    try:

        while True:

            print(f"\n  Fetching API page {page}...")

            response = request_page(
                http,
                government_id,
                page
            )

            try:
                data = response.json()
            except ValueError as error:
                raise RuntimeError(
                    f"Invalid JSON on page {page}"
                ) from error

            if not isinstance(data, dict):
                raise RuntimeError(
                    f"Unexpected response type on page {page}"
                )

            if data.get("message") != "success":
                raise RuntimeError(
                    f"KEMIS API error: {data.get('message')}"
                )

            # KEMIS returns records under "response".
            records = data.get("response")

            if not isinstance(records, list):
                raise RuntimeError(
                    "Missing or invalid KEMIS 'response' field."
                )

            if expected_total is None:

                expected_total = data.get("total")

                if not isinstance(expected_total, int):
                    raise RuntimeError(
                        "Invalid KEMIS total value."
                    )

                print(
                    f"  KEMIS reports {expected_total:,} records."
                )

            raw_count += len(records)

            for record in records:

                if not isinstance(record, dict):
                    skipped_count += 1
                    continue

                name = record.get("senior_school_name")
                county = record.get("county")

                key = make_key(name, county)

                if not key[0]:
                    skipped_count += 1
                    continue

                schools.setdefault(
                    key,
                    {
                        "name": str(name).strip(),
                        "county": str(county or "").strip(),
                    }
                )

            print(
                f"  Page {page}: {len(records)} records | "
                f"{raw_count:,}/{expected_total:,} fetched | "
                f"{len(schools):,} unique schools"
            )

            if raw_count >= expected_total:
                break

            if not records:
                raise RuntimeError(
                    f"Unexpected empty page {page}. "
                    f"Fetched {raw_count:,} of "
                    f"{expected_total:,} records."
                )

            page += 1

            # Small pause to avoid hammering the API.
            time.sleep(0.15)

    finally:
        http.close()

    if raw_count != expected_total:
        raise RuntimeError(
            f"Pagination mismatch: expected "
            f"{expected_total:,}, received {raw_count:,}."
        )

    return schools, raw_count, skipped_count


# ============================================================
# FETCH DATABASE DATA
# ============================================================

def fetch_database_schools(session, government_id):

    rows = (
        session.query(
            School.name,
            School.county
        )
        .join(
            SchoolCombination,
            School.school_id == SchoolCombination.school_id
        )
        .filter(
            SchoolCombination.government_id == government_id
        )
        .all()
    )

    schools = {}

    for name, county in rows:

        key = make_key(name, county)

        if not key[0]:
            continue

        schools.setdefault(
            key,
            {
                "name": str(name).strip(),
                "county": str(county or "").strip(),
            }
        )

    return schools, len(rows)


# ============================================================
# DISPLAY DIFFERENCES
# ============================================================

def display_differences(title, keys, source):

    print(f"\n{title}")
    print("-" * 75)

    if not keys:
        print("None")
        return

    ordered_keys = sorted(keys)

    for key in ordered_keys[:MAX_DISPLAY]:

        school = source[key]

        print(
            f"{school['name']} | {school['county']}"
        )

    remaining = len(ordered_keys) - MAX_DISPLAY

    if remaining:
        print(f"... and {remaining:,} more")


# ============================================================
# AUDIT ONE COMBINATION
# ============================================================

def audit_combination(session, name, government_id):

    print("\n" + "=" * 75)
    print(name)
    print("=" * 75)

    api_schools, raw_count, skipped = fetch_kemis_schools(
        government_id
    )

    db_schools, db_relationship_count = fetch_database_schools(
        session,
        government_id
    )

    api_keys = set(api_schools)
    db_keys = set(db_schools)

    matching = api_keys & db_keys
    api_only = api_keys - db_keys
    db_only = db_keys - api_keys

    print("\nCOMPARISON SUMMARY")
    print("-" * 75)

    print(f"KEMIS raw records           : {raw_count:,}")
    print(f"KEMIS unique schools        : {len(api_keys):,}")
    print(f"KEMIS skipped records       : {skipped:,}")

    print(
        f"Database relationship rows : "
        f"{db_relationship_count:,}"
    )

    print(f"Database unique schools     : {len(db_keys):,}")
    print(f"Matching schools            : {len(matching):,}")
    print(f"API-only schools            : {len(api_only):,}")
    print(f"Database-only schools       : {len(db_only):,}")

    print(
        f"Unique-count difference     : "
        f"{len(api_keys) - len(db_keys):,}"
    )

    display_differences(
        "API-ONLY SCHOOLS",
        api_only,
        api_schools
    )

    display_differences(
        "DATABASE-ONLY SCHOOLS",
        db_only,
        db_schools
    )


# ============================================================
# MAIN
# ============================================================

def main():

    session = SessionLocal()

    try:

        for name, government_id in COMBINATIONS.items():

            audit_combination(
                session,
                name,
                government_id
            )

    except Exception as error:

        print("\nAUDIT FAILED:")
        print(error)
        raise

    finally:
        session.close()

    print("\n" + "=" * 75)
    print("AUDIT COMPLETE - NO DATABASE CHANGES MADE")
    print("=" * 75)


if __name__ == "__main__":
    main()
