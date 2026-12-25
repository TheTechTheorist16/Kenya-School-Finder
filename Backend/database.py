import os

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

APP_ENV = os.environ.get("APP_ENV", "development").strip().lower()
DATABASE_URL = os.environ.get("DATABASE_URL", "").strip()
if APP_ENV == "production" and not DATABASE_URL:
    raise ValueError("Production requires an explicit DATABASE_URL on persistent storage.")
DATABASE_URL = DATABASE_URL or "sqlite:///./schools.db"
CONNECT_ARGS = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}

engine = create_engine(
    DATABASE_URL,
    connect_args=CONNECT_ARGS,
    pool_pre_ping=True,
)

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

Base = declarative_base()
