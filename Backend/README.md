# Kenya School Finder - Backend API

FastAPI + SQLAlchemy REST API serving senior school, pathway, track, subject combination, career, and statistics data from `backend/schools.db`.

## Requirements

- Python 3.10+
- Packages listed in `requirements.txt`: `fastapi`, `uvicorn`, `sqlalchemy`, `pydantic`

## Installation & Running

```bash
cd backend
pip install -r requirements.txt
uvicorn Main:app --host 127.0.0.1 --port 8000 --reload
```

Interactive OpenAPI docs: `http://127.0.0.1:8000/docs`.

## Endpoints

- `GET /` — API health/welcome message.
- `GET /schools` — Paginated school list (`limit`, `offset`).
- `GET /schools/by-combination` — Schools offering a combination code (`code`, optional `limit`).
- `GET /schools/{school_id}` — Detailed school record with pathway stats and subject combinations.
- `GET /school-search` — Search schools by name (`q`, optional `limit`).
- `GET /search` — Combined school & combination search (`combination_code`, `subjects`, `school_name`, `county`, `sub_county`, `cluster`, `gender`, `accommodation`, `institution_type`, `pathway`, `track`, `category`, `limit`). Filtering is case-insensitive and whitespace-trimmed.
- `GET /counties`, `GET /regions`, `GET /sub-counties?county=...` — Location filters.
- `GET /clusters`, `GET /genders`, `GET /accommodations`, `GET /institution-types`, `GET /categories` — School attribute filters.
- `GET /pathways` — Available senior school pathways.
- `GET /tracks?pathway=...` and `GET /filter-tracks` — Tracks filtered by pathway or all tracks.
- `GET /subject-combinations?track=...` — Subject combinations for a track (optional `combination_code`).
- `GET /careers/`, `GET /careers/{career_id}`, `POST /careers/` — Career records (supports optional `q`, `pathway`, `track`, `category` filters on `GET /careers/`).
- `GET /statistics` — Aggregate database counts (`schools`, `subject_combinations`, `counties`, `clusters`, `subjects`).

## Configuration and deployment

`DATABASE_URL` may be set in the process environment; it defaults to `sqlite:///./schools.db` relative to the backend working directory. For production SQLite, use a persistent mounted volume and set the URL to that file. `BACKEND_CORS_ORIGINS` is a comma-separated allowlist; methods are limited to GET and POST and credentials are disabled. The frontend normally calls this API through its same-origin proxy.

`POST /careers/` is disabled unless a server-only `CAREER_ADMIN_TOKEN` is configured and supplied with `X-Admin-Token`. Keep this value out of frontend environment variables and source control.

`GET /health` executes a simple database query and returns 503 when the database is unavailable. Read-only backend tests can be run with `python -m unittest discover -s tests -p "test_*.py" -v` from this directory.

School-name search folds case and whitespace in both the query and stored name. Search results are returned alphabetically; the legacy `recommendation_score` field remains for response compatibility but must not be interpreted as school quality or used to rank results.

## Recent Fixes

- Fixed FastAPI route shadowing by placing `GET /schools/by-combination` before `GET /schools/{school_id}`.
- Removed duplicate `GET /pathways` registration from `routers/filters.py` (canonical handler in `routers/pathways.py`).
- Added `try/finally` DB session cleanup in `pathways.py` and `statistics.py`.
- Made filters case-insensitive and trimmed whitespace across `search.py`, `filters.py`, `tracks.py`, and `subject_combinations.py`, including county variants (`HOMA BAY`/`HOMABAY`, `MURANG'A`/`MURANGA`) and category variant (`INTEGRATED`/`INTERGRATED`).
- Added optional filtering (`q`, `pathway`, `track`, `category`) and safe JSON `aliases` serialization to `routers/careers.py`.
- Added optional `pathway`, `track`, `category`, and `limit` query params to `GET /search`, and pushed `combination_code` filtering into SQL.

## Known Database Notes (`schools.db`)

- **9,211** schools, **418** subject combinations, **65,055** school-combination relationships.
- `careers` and `career_skills` are currently empty (run `python seed_careers.py` from `backend/` once `sqlalchemy` is installed if you want to populate them).
- `region`, `sub_county`, `knec_code`, `institution_type`, and `disability_type` are currently `NULL` in `schools.db` (whereas `all-schools.json` includes `region`, `sub_county`, `knec`, and `institution_type`).
- No fee structure or placement cutoff columns are present.

## Running with the AI Agent

See [`../ai-agent/README.md`](../ai-agent/README.md) for configuring `SCHOOL_API_URL=http://127.0.0.1:8000` to connect the Qwen3/Ollama agent to this backend.

## Safe KEMIS staging refresh

The non-destructive public-source importer is `kemis_staging_import.py`. From this directory, run:

```bash
python kemis_staging_import.py
```

It writes raw response snapshots and staged records to `backend/staging/kemis-staging.sqlite3`, and writes its validation report to `backend/staging/kemis-validation-report.md`. It opens `schools.db` read-only for reconciliation and never promotes staged data. Responses are cached for 24 hours; add `--refresh` to fetch them again. Do not use the legacy `import_kemis_schools.py` when a staging-only refresh is intended.
