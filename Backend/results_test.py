import re
import time
import requests

from bs4 import BeautifulSoup
from urllib.parse import quote

from database import SessionLocal
from models import School, SchoolCombination, SubjectCombination


# ============================================================
# SETTINGS
# ============================================================

COMBINATION_CODE = "ST3006"
TARGET_CLUSTER = "C2"
KCSE_YEAR = "2025"

GOOGLE_URL = "https://www.google.com/search?q="

HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/139.0.0.0 Safari/537.36 Edg/139.0.0.0"
    )
}


# ============================================================
# GET C2 SCHOOLS FROM LOCAL DATABASE
# ============================================================

def get_c2_schools():

    db = SessionLocal()

    try:

        combination = (
            db.query(SubjectCombination)
            .filter(
                SubjectCombination.combination_code
                == COMBINATION_CODE
            )
            .first()
        )

        if not combination:

            print(
                f"\nERROR: Combination "
                f"{COMBINATION_CODE} was not found."
            )

            return []

        print("\n" + "=" * 70)
        print("COMBINATION")
        print("=" * 70)

        print("Code :", combination.combination_code)
        print("Name :", combination.combination_name)
        print("UUID :", combination.government_id)

        relationships = (

            db.query(SchoolCombination)

            .join(
                School,
                School.school_id
                == SchoolCombination.school_id
            )

            .filter(
                SchoolCombination.government_id
                == combination.government_id
            )

            .filter(
                SchoolCombination.cluster
                == TARGET_CLUSTER
            )

            .all()
        )

        schools = []

        seen = set()

        for relationship in relationships:

            school = relationship.school

            if not school:
                continue

            if school.school_id in seen:
                continue

            seen.add(school.school_id)

            schools.append({
                "school_id": school.school_id,
                "name": school.name,
                "county": school.county,
                "cluster": relationship.cluster,
                "gender": relationship.gender,
                "accommodation": relationship.accommodation
            })

        return schools

    finally:

        db.close()


# ============================================================
# CLEAN SCHOOL NAME
# ============================================================

def clean_school_name(name):

    name = name.upper()

    name = name.replace("SECONDARY SCHOOL", "")
    name = name.replace("SECONDARY", "")
    name = name.replace("HIGH SCHOOL", "")
    name = name.replace("HIGH", "")

    name = re.sub(
        r"[^A-Z0-9 ]",
        " ",
        name
    )

    name = re.sub(
        r"\s+",
        " ",
        name
    )

    return name.strip()


# ============================================================
# SEARCH GOOGLE
# ============================================================

def google_search(query):

    url = GOOGLE_URL + quote(query)

    try:

        response = requests.get(
            url,
            headers=HEADERS,
            timeout=15
        )

        response.raise_for_status()

        soup = BeautifulSoup(
            response.text,
            "html.parser"
        )

        return soup.get_text(
            " ",
            strip=True
        )

    except Exception as e:

        print(
            f"   Search error: {e}"
        )

        return ""


# ============================================================
# EXTRACT MEAN SCORE
# ============================================================

def extract_mean_score(text):

    if not text:
        return None

    patterns = [

        # Mean Score: 7.123
        r"mean\s+score"
        r"\s*[:\-]?\s*"
        r"([0-9]{1,2}\.[0-9]{1,4})",

        # Mean: 7.123
        r"mean"
        r"\s*[:\-]?\s*"
        r"([0-9]{1,2}\.[0-9]{1,4})",

        # School Mean: 7.123
        r"school\s+mean"
        r"\s*[:\-]?\s*"
        r"([0-9]{1,2}\.[0-9]{1,4})",

        # 2025 Mean Score: 7.123
        r"2025"
        r"\s+mean\s+score"
        r"\s*[:\-]?\s*"
        r"([0-9]{1,2}\.[0-9]{1,4})",

        # 2025 School Mean: 7.123
        r"2025"
        r"\s+school\s+mean"
        r"\s*[:\-]?\s*"
        r"([0-9]{1,2}\.[0-9]{1,4})",
    ]

    for pattern in patterns:

        match = re.search(
            pattern,
            text,
            re.IGNORECASE
        )

        if match:

            try:

                score = float(
                    match.group(1)
                )

                # KCSE mean scores are normally
                # between 1.0 and 12.0.

                if 1 <= score <= 12:

                    return score

            except ValueError:

                pass

    return None


# ============================================================
# SEARCH ONE SCHOOL
# ============================================================

def find_kcse_mean(school_name):

    clean_name = clean_school_name(
        school_name
    )

    queries = [

        f'"{school_name}" "2025 KCSE" "mean score"',

        f'"{school_name}" "KCSE 2025" mean',

        f'"{clean_name}" "2025" "mean score"',

        f'"{school_name}" KCSE results 2025',

    ]

    for query in queries:

        print(
            f"   Searching: {query}"
        )

        text = google_search(
            query
        )

        score = extract_mean_score(
            text
        )

        if score is not None:

            return score

        # Small delay so we don't hammer
        # the search engine.

        time.sleep(1)

    return None


# ============================================================
# MAIN
# ============================================================

def main():

    print("=" * 70)
    print("C2 KCSE RESULTS SEARCH")
    print("=" * 70)

    print()
    print(
        f"Combination : {COMBINATION_CODE}"
    )

    print(
        f"Cluster     : {TARGET_CLUSTER}"
    )

    print(
        f"KCSE Year   : {KCSE_YEAR}"
    )


    # --------------------------------------------------------
    # GET SCHOOLS FROM DATABASE
    # --------------------------------------------------------

    schools = get_c2_schools()

    print("\n" + "=" * 70)
    print("DATABASE RESULTS")
    print("=" * 70)

    print(
        f"\nC2 schools offering "
        f"{COMBINATION_CODE}: {len(schools)}"
    )


    if not schools:

        print(
            "\nNo C2 schools found."
        )

        return


    for i, school in enumerate(
        schools,
        start=1
    ):

        print(
            f"{i:3}. "
            f"{school['name']} "
            f"| {school['county']}"
        )


    # --------------------------------------------------------
    # SEARCH KCSE RESULTS
    # --------------------------------------------------------

    print("\n" + "=" * 70)
    print("SEARCHING KCSE RESULTS")
    print("=" * 70)

    results = []


    for index, school in enumerate(
        schools,
        start=1
    ):

        print()
        print(
            f"[{index}/{len(schools)}] "
            f"{school['name']}"
        )

        score = find_kcse_mean(
            school["name"]
        )

        if score is None:

            print(
                "   ❌ Mean score not found"
            )

        else:

            print(
                f"   ✅ Mean score: {score}"
            )

        results.append({

            **school,

            "kcse_mean": score

        })

        # Delay between schools

        time.sleep(2)


    # --------------------------------------------------------
    # SORT
    # --------------------------------------------------------

    results.sort(

        key=lambda x:
            x["kcse_mean"]
            if x["kcse_mean"] is not None
            else -1,

        reverse=True

    )


    # --------------------------------------------------------
    # FINAL RESULTS
    # --------------------------------------------------------

    print("\n\n" + "=" * 70)
    print("C2 SCHOOLS RANKED BY 2025 KCSE MEAN")
    print("=" * 70)

    print()

    found = 0

    for index, school in enumerate(
        results,
        start=1
    ):

        score = school["kcse_mean"]

        if score is None:

            score_text = "NOT FOUND"

        else:

            score_text = f"{score:.3f}"

            found += 1

        print(
            f"{index:3}. "
            f"{school['name']}"
        )

        print(
            f"     County : "
            f"{school['county']}"
        )

        print(
            f"     Mean   : "
            f"{score_text}"
        )

        print()


    # --------------------------------------------------------
    # HIGHEST
    # --------------------------------------------------------

    valid_results = [

        school

        for school in results

        if school["kcse_mean"] is not None

    ]


    print("=" * 70)
    print("SUMMARY")
    print("=" * 70)

    print(
        f"\nC2 schools in database : "
        f"{len(schools)}"
    )

    print(
        f"KCSE results found     : "
        f"{found}"
    )

    print(
        f"KCSE results missing   : "
        f"{len(schools) - found}"
    )


    if valid_results:

        best = valid_results[0]

        print("\n" + "=" * 70)
        print("HIGHEST FOUND")
        print("=" * 70)

        print(
            f"\nSchool : {best['name']}"
        )

        print(
            f"County : {best['county']}"
        )

        print(
            f"Mean   : "
            f"{best['kcse_mean']:.3f}"
        )


    print("\n" + "=" * 70)
    print("DONE")
    print("=" * 70)


# ============================================================
# RUN
# ============================================================

if __name__ == "__main__":
    main()