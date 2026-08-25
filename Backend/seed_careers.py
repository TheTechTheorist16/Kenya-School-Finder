import json
from datetime import date

from database import SessionLocal
from models import Career


SOURCE_URL = (
    "https://selection-placement.kemis.go.ke/pathways?start=career"
)


CAREERS = [

    # =========================
    # STEM - PURE SCIENCES
    # =========================

    {
        "name": "Nurse",
        "aliases": ["nursing", "registered nurse"],
        "pathway": "STEM",
        "track": "PURE SCIENCES",
        "description": (
            "Needs a strong Biology and Chemistry background."
        ),
    },

    {
        "name": "Medical Doctor",
        "aliases": ["doctor", "medicine", "physician"],
        "pathway": "STEM",
        "track": "PURE SCIENCES",
        "description": (
            "Needs a strong Biology and Chemistry background."
        ),
    },

    {
        "name": "Pharmacist",
        "aliases": ["pharmacy"],
        "pathway": "STEM",
        "track": "PURE SCIENCES",
        "description": (
            "Needs a strong Biology and Chemistry background."
        ),
    },

    {
        "name": "Clinical Officer",
        "aliases": ["clinical medicine"],
        "pathway": "STEM",
        "track": "PURE SCIENCES",
        "description": (
            "Needs a strong Biology and Chemistry background."
        ),
    },

    {
        "name": "Veterinary Doctor",
        "aliases": [
            "vet",
            "veterinary",
            "veterinarian"
        ],
        "pathway": "STEM",
        "track": "PURE SCIENCES",
        "description": (
            "Needs a strong Biology and Chemistry background."
        ),
    },

    {
        "name": "Laboratory Technologist",
        "aliases": [
            "lab technician",
            "medical lab"
        ],
        "pathway": "STEM",
        "track": "PURE SCIENCES",
        "description": (
            "Needs a strong Biology and Chemistry background."
        ),
    },


    # =========================
    # STEM - APPLIED SCIENCES
    # =========================

    {
        "name": "Software Engineer",
        "aliases": [
            "software developer",
            "programmer",
            "ict",
            "computer science"
        ],
        "pathway": "STEM",
        "track": "APPLIED SCIENCES",
        "description": "Builds on Computer Studies.",
    },

    {
        "name": "Agricultural Officer",
        "aliases": [
            "agriculture",
            "agronomist",
            "farming"
        ],
        "pathway": "STEM",
        "track": "APPLIED SCIENCES",
        "description": "Builds on Agriculture.",
    },

    {
        "name": "Nutritionist",
        "aliases": [
            "dietician",
            "dietitian",
            "nutrition"
        ],
        "pathway": "STEM",
        "track": "APPLIED SCIENCES",
        "description": "Builds on Home Science.",
    },


    # =========================
    # STEM - TECHNICAL STUDIES
    # =========================

    {
        "name": "Civil Engineer",
        "aliases": [
            "civil engineering",
            "construction engineer"
        ],
        "pathway": "STEM",
        "track": "TECHNICAL STUDIES",
        "description": (
            "Builds on Building & Construction, "
            "Physics and Advanced Mathematics."
        ),
    },

    {
        "name": "Electrical Engineer",
        "aliases": [
            "electrical engineering"
        ],
        "pathway": "STEM",
        "track": "TECHNICAL STUDIES",
        "description": (
            "Builds on Electricity, Physics "
            "and Advanced Mathematics."
        ),
    },

    {
        "name": "Mechanical Engineer",
        "aliases": [
            "automotive engineer",
            "motor vehicle mechanic"
        ],
        "pathway": "STEM",
        "track": "TECHNICAL STUDIES",
        "description": (
            "Builds on Power Mechanics, Physics "
            "and Advanced Mathematics."
        ),
    },

    {
        "name": "Architect",
        "aliases": [
            "architecture"
        ],
        "pathway": "STEM",
        "track": "TECHNICAL STUDIES",
        "description": (
            "Builds on Building & Construction, "
            "Physics and Advanced Mathematics."
        ),
    },

    {
        "name": "Pilot",
        "aliases": [
            "aviation",
            "commercial pilot"
        ],
        "pathway": "STEM",
        "track": "TECHNICAL STUDIES",
        "description": "Builds on Aviation.",
    },

    {
        "name": "Marine Officer",
        "aliases": [
            "fisheries",
            "marine engineer"
        ],
        "pathway": "STEM",
        "track": "TECHNICAL STUDIES",
        "description": "Builds on Marine & Fisheries.",
    },

    {
        "name": "Media Technician",
        "aliases": [
            "film production",
            "video production"
        ],
        "pathway": "STEM",
        "track": "TECHNICAL STUDIES",
        "description": "Builds on Media Technology.",
    },


    # =========================
    # SOCIAL SCIENCES
    # =========================

    {
        "name": "Lawyer",
        "aliases": [
            "advocate",
            "law"
        ],
        "pathway": "SOCIAL SCIENCES",
        "track": "HUMANITIES & BUSINESS STUDIES",
        "description": (
            "Builds on History & Citizenship "
            "and Business Studies."
        ),
    },

    {
        "name": "Accountant",
        "aliases": [
            "accounting",
            "cpa"
        ],
        "pathway": "SOCIAL SCIENCES",
        "track": "HUMANITIES & BUSINESS STUDIES",
        "description": "Builds on Business Studies.",
    },

    {
        "name": "Business Manager",
        "aliases": [
            "entrepreneur",
            "business studies"
        ],
        "pathway": "SOCIAL SCIENCES",
        "track": "HUMANITIES & BUSINESS STUDIES",
        "description": "Builds on Business Studies.",
    },

    {
        "name": "Diplomat",
        "aliases": [
            "foreign affairs",
            "international relations"
        ],
        "pathway": "SOCIAL SCIENCES",
        "track": "HUMANITIES & BUSINESS STUDIES",
        "description": (
            "Builds on History & Citizenship "
            "and Geography."
        ),
    },

    {
        "name": "Journalist",
        "aliases": [
            "journalism",
            "reporter"
        ],
        "pathway": "SOCIAL SCIENCES",
        "track": "LANGUAGES & LITERATURE",
        "description": (
            "Builds on Literature in English "
            "and Fasihi ya Kiswahili."
        ),
    },

    {
        "name": "Translator",
        "aliases": [
            "interpreter"
        ],
        "pathway": "SOCIAL SCIENCES",
        "track": "LANGUAGES & LITERATURE",
        "description": (
            "Builds on foreign and indigenous languages."
        ),
    },

    {
        "name": "Language Teacher",
        "aliases": [
            "english teacher",
            "kiswahili teacher"
        ],
        "pathway": "SOCIAL SCIENCES",
        "track": "LANGUAGES & LITERATURE",
        "description": (
            "Builds on Literature in English "
            "and Fasihi ya Kiswahili."
        ),
    },


    # =========================
    # ARTS & SPORTS SCIENCE
    # =========================

    {
        "name": "Musician",
        "aliases": [
            "music",
            "singer"
        ],
        "pathway": "ARTS & SPORTS SCIENCE",
        "track": "ARTS",
        "description": "Builds on Music & Dance.",
    },

    {
        "name": "Actor",
        "aliases": [
            "film director",
            "theatre"
        ],
        "pathway": "ARTS & SPORTS SCIENCE",
        "track": "ARTS",
        "description": "Builds on Theatre & Film.",
    },

    {
        "name": "Graphic Designer",
        "aliases": [
            "fine artist",
            "artist"
        ],
        "pathway": "ARTS & SPORTS SCIENCE",
        "track": "ARTS",
        "description": "Builds on Fine Arts.",
    },

    {
        "name": "Professional Athlete",
        "aliases": [
            "athlete",
            "footballer"
        ],
        "pathway": "ARTS & SPORTS SCIENCE",
        "track": "SPORTS",
        "description": "Builds on Sports & Recreation.",
    },

    {
        "name": "Sports Coach",
        "aliases": [
            "coach",
            "physical trainer"
        ],
        "pathway": "ARTS & SPORTS SCIENCE",
        "track": "SPORTS",
        "description": "Builds on Sports & Recreation.",
    },
]


def seed_careers():

    db = SessionLocal()

    try:

        added = 0
        skipped = 0

        for data in CAREERS:

            existing = (
                db.query(Career)
                .filter(
                    Career.name == data["name"]
                )
                .first()
            )

            if existing:
                skipped += 1
                continue

            career = Career(
                name=data["name"],

                category=data["pathway"],

                pathway=data["pathway"],

                track=data["track"],

                aliases=json.dumps(
                    data["aliases"]
                ),

                description=data["description"],

                source_url=SOURCE_URL,

                last_verified=date.today(),
            )

            db.add(career)

            added += 1

        db.commit()

        print(
            f"Added {added} careers."
        )

        print(
            f"Skipped {skipped} existing careers."
        )

    finally:

        db.close()


if __name__ == "__main__":
    seed_careers()