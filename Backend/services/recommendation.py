from models import School


def calculate_score(school: School, matching):

    score = 0

    # ============================================================
    # MATCHING COMBINATIONS
    # ============================================================

    score += min(len(matching), 40)


    # ============================================================
    # COUNT PATHWAYS
    # ============================================================

    stem = 0
    social = 0
    arts = 0

    for relationship in school.combinations:

        combination = relationship.combination

        if not combination:
            continue

        pathway = (
            combination.pathway or ""
        ).lower()

        if "stem" in pathway:

            stem += 1

        elif "social" in pathway:

            social += 1

        elif "arts" in pathway:

            arts += 1


    # ============================================================
    # PATHWAY BONUSES
    # ============================================================

    score += min(stem // 2, 15)

    score += min(social // 3, 8)

    score += min(arts // 3, 7)


    # ============================================================
    # CLUSTER BONUS
    # ============================================================

    cluster_bonus = {
        "C1": 20,
        "C2": 16,
        "C3": 12,
        "C4": 8,
        "C5": 4,
    }

    score += cluster_bonus.get(
        school.cluster,
        0
    )


    # ============================================================
    # PRIVATE SCHOOL BONUS
    # ============================================================

    if school.institution_type == "PRIVATE":

        score += 5


    # ============================================================
    # MAX SCORE
    # ============================================================

    return min(score, 100)