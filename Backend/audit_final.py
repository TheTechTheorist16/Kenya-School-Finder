
import requests

BASE_URL = (
    "https://selection-placement.kemis.go.ke"
    "/api/open/schools-by-combination"
)

COMBINATIONS = {
    "Biology,Chemistry,Physics":
        "cd41853d-45a1-4274-b6bf-5ccff544b080",

    "Business Studies,Geography,History & Citizenship":
        "72408fc3-0cf1-4928-882d-14e551bfe8c0",
}

for name, government_id in COMBINATIONS.items():
    print("\n" + "=" * 65)
    print(name)
    print("=" * 65)

    page = 1
    total = 0
    seen = set()

    while True:
        response = requests.get(
            BASE_URL,
            params={
                "subject_combination_id": government_id,
                "page": page,
                "limit": 100,
            },
            timeout=60,
        )

        response.raise_for_status()
        data = response.json()
        schools = data.get("response", [])

        if not schools:
            break

        for school in schools:
            key = (
                school.get("senior_school_name", "").strip().casefold(),
                school.get("county", "").strip().casefold(),
            )
            seen.add(key)

        total += len(schools)

        print(f"Page {page}: {len(schools)} records")

        if len(schools) < 100:
            break

        page += 1

    print(f"Total API records: {total:,}")
    print(f"Unique name/county pairs: {len(seen):,}")
