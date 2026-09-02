from sqlalchemy import Column, Date, Integer, String, ForeignKey, Text
from sqlalchemy.orm import relationship

from database import Base


# ============================================================
# SCHOOLS
# ============================================================

class School(Base):
    __tablename__ = "schools"

    id = Column(Integer, primary_key=True, index=True)

    # Internal stable ID generated from school name
    school_id = Column(
        String,
        unique=True,
        index=True
    )

    name = Column(
        String,
        index=True
    )

    region = Column(String)
    county = Column(String)
    sub_county = Column(String)

    knec_code = Column(String)

    institution_type = Column(String)

    cluster = Column(String)

    category = Column(String)

    disability_type = Column(String)

    accommodation = Column(String)

    gender = Column(String)

    combinations = relationship(
        "SchoolCombination",
        back_populates="school",
        cascade="all, delete"
    )


# ============================================================
# SUBJECT COMBINATIONS
# ============================================================

class SubjectCombination(Base):

    __tablename__ = "subject_combinations"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    # Official KEMIS UUID
    government_id = Column(
        String,
        unique=True,
        index=True,
        nullable=False
    )

    pathway = Column(
        String,
        index=True
    )

    track = Column(
        String,
        index=True
    )

    combination_code = Column(
        String,
        index=True
    )

    combination_name = Column(
        String
    )

    schools = relationship(
        "SchoolCombination",
        back_populates="combination",
        cascade="all, delete"
    )


# ============================================================
# SCHOOL ↔ SUBJECT COMBINATION
# ============================================================

class SchoolCombination(Base):

    __tablename__ = "school_combinations"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    school_id = Column(
        String,
        ForeignKey("schools.school_id"),
        nullable=False,
        index=True
    )

    government_id = Column(
        String,
        ForeignKey(
            "subject_combinations.government_id"
        ),
        nullable=False,
        index=True
    )

    # KEMIS information for this particular relationship
    cluster = Column(String)
    category = Column(String)
    gender = Column(String)
    accommodation = Column(String)

    school = relationship(
        "School",
        back_populates="combinations"
    )

    combination = relationship(
        "SubjectCombination",
        back_populates="schools"
    )


# ============================================================
# CAREERS
# ============================================================

class Career(Base):

    __tablename__ = "careers"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    name = Column(
        String,
        nullable=False,
        unique=True,
        index=True
    )

    category = Column(
        String,
        nullable=False,
        index=True
    )

    pathway = Column(
        String,
        index=True
    )

    track = Column(
        String,
        index=True
    )

    aliases = Column(Text)

    description = Column(Text)

    education_level = Column(String)

    work_environment = Column(String)

    fun_fact = Column(Text)

    source_url = Column(String)

    last_verified = Column(Date)

    skills = relationship(
        "CareerSkill",
        back_populates="career",
        cascade="all, delete"
    )


# ============================================================
# CAREER SKILLS
# ============================================================

class CareerSkill(Base):

    __tablename__ = "career_skills"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    career_id = Column(
        Integer,
        ForeignKey("careers.id"),
        nullable=False
    )

    skill = Column(
        String,
        nullable=False
    )

    career = relationship(
        "Career",
        back_populates="skills"
    )