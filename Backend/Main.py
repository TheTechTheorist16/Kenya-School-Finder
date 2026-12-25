import os

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

from database import SessionLocal
from routers.pathways import router as pathways_router
from routers.schools import router as schools_router
from routers.filters import router as filters_router
from routers.statistics import router as statistics_router
from routers.search import router as search_router
from routers.tracks import router as tracks_router
from routers.subject_combinations import router as combinations_router
from routers.careers import router as careers_router


app = FastAPI(
    title="The Tech Theorist - Kenya School Finder API",
    version="1.0.0"
)

_DEFAULT_CORS_ORIGINS = [
    "https://kenya-school-finder.vercel.app",
    "https://eduschool-finder.lovable.app",
    "http://localhost:8080",
    "http://localhost:5173",
    "http://localhost:5500",
    "http://127.0.0.1:5500",
]
BACKEND_CORS_ORIGINS = [
    origin.strip()
    for origin in os.environ.get(
        "BACKEND_CORS_ORIGINS", ",".join(_DEFAULT_CORS_ORIGINS)
    ).split(",")
    if origin.strip()
]
if (
    os.environ.get("APP_ENV", "development").strip().lower() == "production"
    and "*" in BACKEND_CORS_ORIGINS
):
    raise ValueError("Production BACKEND_CORS_ORIGINS must use explicit origins, not a wildcard.")


# ============================================================
# CORS
# ============================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=BACKEND_CORS_ORIGINS,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Accept", "Content-Type", "X-Admin-Token"],
)


# ============================================================
# REGISTER ROUTERS
# ============================================================

app.include_router(schools_router)
app.include_router(filters_router)
app.include_router(statistics_router)
app.include_router(search_router)
app.include_router(tracks_router)
app.include_router(combinations_router)
app.include_router(pathways_router)
app.include_router(careers_router)


# ============================================================
# HOME
# ============================================================

@app.get("/")
def home():
    return {
        "message": "Welcome to the The Tech Theorist - Kenya School Finder API",
        "status": "online"
    }


@app.get("/health")
def health():
    db = SessionLocal()
    try:
        db.execute(text("SELECT 1"))
        return {"status": "healthy", "database": "reachable"}
    except SQLAlchemyError as exc:
        raise HTTPException(status_code=503, detail="Database unavailable") from exc
    finally:
        db.close()
