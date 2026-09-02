import requests
import json
import time
import urllib3
import os

from regions import regions


urllib3.disable_warnings(
    urllib3.exceptions.InsecureRequestWarning
)


BASE_URL = "https://selection.education.go.ke/api/api/v1/filter/senior-schools"

JSON_FILE = "all-schools.json"

MAX_RETRIES = 5
RETRY_DELAY = 5


# ============================================================
# LOAD EXISTING SCHOOLS
# ============================================================

existing_schools = {}

if os.path.exists(JSON_FILE):

    print("Loading existing schools...")

    try:

        with open(
            JSON_FILE,
            "r",
            encoding="utf-8"
        ) as f:

            old_data = json.load(f)


        for school in old_data:

            if "id" in school:

                existing_schools[school["id"]] = school


        print(
            f"Loaded {len(existing_schools)} existing schools."
        )

    except Exception as e:

        print(
            f"ERROR loading existing JSON: {e}"
        )

        raise

else:

    print(
        "No existing all-schools.json found."
    )


# ============================================================
# SESSION
# ============================================================

session = requests.Session()

session.headers.update({
    "User-Agent": "Mozilla/5.0"
})


# ============================================================
# DOWNLOAD
# ============================================================

new_count = 0
updated_count = 0
failed_count = 0


for region, counties in regions.items():

    print(f"\n===== {region} =====")


    for county, subcounties in counties.items():

        print(f"County: {county}")


        for subcounty in subcounties:

            print(f"  {subcounty}")


            page = 1
            previous_ids = set()


            while True:

                success = False


                # ====================================================
                # RETRIES
                # ====================================================

                for attempt in range(1, MAX_RETRIES + 1):

                    try:

                        response = session.get(
                            BASE_URL,
                            params={
                                "region": region,
                                "county": county,
                                "sub-county": subcounty,
                                "page": page
                            },
                            timeout=60,
                            verify=False
                        )


                        response.raise_for_status()


                        data = response.json()


                        schools = data.get(
                            "senior_schools",
                            []
                        )


                        success = True

                        break


                    except Exception as e:

                        print(
                            f"    Attempt "
                            f"{attempt}/{MAX_RETRIES} failed: "
                            f"{e}"
                        )


                        if attempt < MAX_RETRIES:

                            time.sleep(
                                RETRY_DELAY * attempt
                            )


                # ====================================================
                # ALL RETRIES FAILED
                # ====================================================

                if not success:

                    print(
                        f"    FAILED page {page}. "
                        f"Moving to next subcounty."
                    )

                    failed_count += 1

                    break


                # ====================================================
                # NO SCHOOLS
                # ====================================================

                if not schools:

                    break


                # ====================================================
                # CHECK FOR REPEATED PAGE
                # ====================================================

                current_ids = {
                    school["id"]
                    for school in schools
                    if "id" in school
                }


                if current_ids == previous_ids:

                    print(
                        "    Same schools again. "
                        "Stopping pages."
                    )

                    break


                previous_ids = current_ids


                added = 0
                updated = 0


                # ====================================================
                # PROCESS SCHOOLS
                # ====================================================

                for school in schools:

                    sid = school.get("id")


                    if not sid:

                        continue


                    # Add our location information
                    school["region"] = region
                    school["county"] = county
                    school["sub_county"] = subcounty


                    # ------------------------------------------------
                    # NEW SCHOOL
                    # ------------------------------------------------

                    if sid not in existing_schools:

                        existing_schools[sid] = school

                        added += 1

                        new_count += 1


                    # ------------------------------------------------
                    # EXISTING SCHOOL
                    # ------------------------------------------------

                    else:

                        old_school = existing_schools[sid]


                        # Update government information
                        old_school.update(school)


                        updated += 1

                        updated_count += 1


                print(
                    f"    Page {page}: "
                    f"{len(schools)} returned, "
                    f"+{added} new, "
                    f"{updated} updated, "
                    f"(Total {len(existing_schools)})"
                )


                # ====================================================
                # PAGINATION
                # ====================================================

                # The API appears to use 10 schools per page
                # but we also protect against repeated pages.

                if len(schools) < 10:

                    break


                page += 1


                # Small delay so we don't hammer the server
                time.sleep(0.3)


# ============================================================
# SAVE
# ============================================================

all_schools = list(
    existing_schools.values()
)


with open(
    JSON_FILE,
    "w",
    encoding="utf-8"
) as f:

    json.dump(
        all_schools,
        f,
        indent=2,
        ensure_ascii=False
    )


# ============================================================
# RESULTS
# ============================================================

print("\n============================================================")
print("UPDATE COMPLETE")
print("============================================================")

print(
    f"Schools already/new total : {len(all_schools)}"
)

print(
    f"New schools added         : {new_count}"
)

print(
    f"Existing records updated  : {updated_count}"
)

print(
    f"Failed pages              : {failed_count}"
)

print(
    f"Saved to                  : {JSON_FILE}"
)

print("============================================================")