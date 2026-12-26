"""Fetch public KEMIS school data into an isolated staging database.

This module never writes to the application database. Original source responses
are retained in the staging database for auditing and replay.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import sqlite3
import sys
import tempfile
import time
import urllib.error
import urllib.parse
import urllib.request

from collections import Counter
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Callable


IMPORTER_VERSION = "1.2.0"
BASE_URL = "https://selection-placement.kemis.go.ke"

DEFAULT_TIMEOUT_SECONDS = 20
DEFAULT_RETRIES = 3
DEFAULT_CACHE_TTL_SECONDS = 24 * 60 * 60
DEFAULT_REQUEST_DELAY_SECONDS = 0.25
DEFAULT_MAX_DROP_PERCENT = 20.0

DEFAULT_STAGING_PATH = (
    Path(__file__).resolve().parent / "staging" / "kemis-staging.sqlite3"
)
DEFAULT_REPORT_PATH = (
    Path(__file__).resolve().parent / "staging" / "kemis-validation-report.md"
)
DEFAULT_PRODUCTION_PATH = Path(__file__).resolve().parent / "schools.db"

SNAPSHOT_TABLES = {
    "locations": "staged_locations",
    "schools": "staged_schools",
    "combinations": "staged_combinations",
    "relationships": "staged_relationships",
}


class FetchError(RuntimeError):
    """A public source request failed after bounded retries."""


def utc_now() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def canonical_json(value: Any) -> str:
    return json.dumps(
        value, ensure_ascii=False, sort_keys=True, separators=(",", ":")
    )


def markdown_cell(value: Any) -> str:
    return str(value if value is not None else "").replace("|", "\\|").replace(
        "\n", " "
    )


def response_payload(document: Any) -> Any:
    """Validate and unwrap the portal's common response envelope."""
    if isinstance(document, dict):
        if document.get("success") is False:
            message = (
                document.get("message")
                or document.get("error")
                or "unknown API error"
            )
            raise ValueError(f"KEMIS API reported failure: {message}")
        if "response" in document:
            return document["response"]
    return document


def get_field(value: Any, *names: str) -> Any:
    if not isinstance(value, dict):
        return None
    for name in names:
        if name in value:
            return value[name]
    return None


def _extract_list(document: Any, label: str) -> list[dict[str, Any]]:
    payload = response_payload(document)
    if not isinstance(payload, list):
        raise ValueError(f"{label} response did not contain a list")
    invalid_count = sum(1 for item in payload if not isinstance(item, dict))
    if invalid_count:
        raise ValueError(
            f"{label} response contained {invalid_count} invalid list entries"
        )
    return payload


def _school_id(school: dict[str, Any]) -> str | None:
    value = get_field(school, "id", "school_id")
    if value is None:
        return None
    result = str(value).strip()
    return result or None


def _location_id(location: dict[str, Any]) -> str | None:
    value = get_field(location, "id", "location_id")
    if value is None:
        return None
    result = str(value).strip()
    return result or None


def _combination_entries(profile: Any) -> list[dict[str, Any]]:
    payload = response_payload(profile)
    if not isinstance(payload, dict):
        raise ValueError("profile response was not an object")
    subjects = payload.get("subjects")
    if not isinstance(subjects, list):
        raise ValueError("profile response did not contain a subjects list")
    invalid_count = sum(1 for entry in subjects if not isinstance(entry, dict))
    if invalid_count:
        raise ValueError(
            f"profile subjects contained {invalid_count} invalid entries"
        )
    return subjects


class PublicJsonClient:
    """Small stdlib HTTP client with bounded retries, pacing, and SQLite cache."""

    def __init__(
        self,
        connection: sqlite3.Connection,
        *,
        timeout: int = DEFAULT_TIMEOUT_SECONDS,
        retries: int = DEFAULT_RETRIES,
        cache_ttl: int = DEFAULT_CACHE_TTL_SECONDS,
        delay: float = DEFAULT_REQUEST_DELAY_SECONDS,
        opener: Callable[..., Any] | None = None,
        sleeper: Callable[[float], None] = time.sleep,
    ) -> None:
        self.connection = connection
        self.timeout = timeout
        self.retries = retries
        self.cache_ttl = cache_ttl
        self.delay = delay
        self.opener = opener or urllib.request.urlopen
        self.sleeper = sleeper
        self._last_request = 0.0

    @staticmethod
    def make_url(
        path: str, params: dict[str, Any] | None = None
    ) -> str:
        encoded = urllib.parse.urlencode(sorted((params or {}).items()))
        return f"{BASE_URL}{path}" + (f"?{encoded}" if encoded else "")

    def _fetch(self, url: str) -> tuple[int, bytes]:
        request = urllib.request.Request(
            url,
            headers={
                "Accept": "application/json",
                "User-Agent": "KenyaSchoolFinder-StagingImporter/1.2",
            },
            method="GET",
        )
        for attempt in range(self.retries):
            elapsed = time.monotonic() - self._last_request
            if elapsed < self.delay:
                self.sleeper(self.delay - elapsed)
            self._last_request = time.monotonic()
            try:
                with self.opener(request, timeout=self.timeout) as response:
                    status = getattr(response, "status", 200)
                    if status < 200 or status >= 300:
                        raise FetchError(f"HTTP {status}")
                    return status, response.read()
            except (
                urllib.error.URLError,
                TimeoutError,
                OSError,
                FetchError,
            ) as exc:
                if attempt + 1 >= self.retries:
                    raise FetchError(str(exc)) from exc
                self.sleeper(min(2**attempt, 8))
        raise FetchError("request failed")

    def get_json(
        self,
        path: str,
        params: dict[str, Any] | None = None,
        *,
        refresh: bool = False,
    ) -> tuple[Any, dict[str, Any]]:
        url = self.make_url(path, params)
        now = datetime.now(timezone.utc)
        row = self.connection.execute(
            """
            SELECT fetched_at, response_sha256, raw_json
            FROM source_responses
            WHERE endpoint = ?
            ORDER BY fetched_at DESC LIMIT 1
            """,
            (url,),
        ).fetchone()

        if row and not refresh:
            try:
                cached_at = datetime.fromisoformat(row[0])
                age = (now - cached_at).total_seconds()
                if 0 <= age <= self.cache_ttl:
                    return json.loads(row[2]), {
                        "endpoint": url,
                        "fetched_at": row[0],
                        "response_sha256": row[1],
                        "cache_hit": True,
                    }
            except (TypeError, ValueError, json.JSONDecodeError):
                pass

        status, body = self._fetch(url)
        digest = hashlib.sha256(body).hexdigest()
        try:
            raw_text = body.decode("utf-8")
            document = json.loads(raw_text)
        except (UnicodeDecodeError, json.JSONDecodeError) as exc:
            raise FetchError(
                f"response was not valid UTF-8 JSON: {exc}"
            ) from exc

        fetched_at = utc_now()
        self.connection.execute(
            """
            INSERT INTO source_responses(
                endpoint, parameters_json, fetched_at, http_status,
                response_sha256, importer_version, raw_json
            ) VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (
                url, canonical_json(params or {}), fetched_at, status,
                digest, IMPORTER_VERSION, raw_text,
            ),
        )
        self.connection.commit()
        return document, {
            "endpoint": url,
            "fetched_at": fetched_at,
            "response_sha256": digest,
            "cache_hit": False,
        }


def initialize_staging(connection: sqlite3.Connection) -> None:
    connection.execute("PRAGMA foreign_keys = ON")
    connection.executescript(
        """
        CREATE TABLE IF NOT EXISTS source_responses (
            id INTEGER PRIMARY KEY,
            endpoint TEXT NOT NULL,
            parameters_json TEXT NOT NULL,
            fetched_at TEXT NOT NULL,
            http_status INTEGER NOT NULL,
            response_sha256 TEXT NOT NULL,
            importer_version TEXT NOT NULL,
            raw_json TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_source_responses_endpoint
            ON source_responses(endpoint);

        CREATE TABLE IF NOT EXISTS staged_locations (
            portal_location_id TEXT PRIMARY KEY,
            county_raw TEXT,
            sub_county_raw TEXT,
            raw_json TEXT NOT NULL,
            source_response_id INTEGER REFERENCES source_responses(id)
        );
        CREATE TABLE IF NOT EXISTS staged_schools (
            portal_school_id TEXT PRIMARY KEY,
            location_id TEXT,
            institution_name_raw TEXT,
            institution_code_raw TEXT,
            knec_code_raw TEXT,
            county_raw TEXT,
            sub_county_raw TEXT,
            region_raw TEXT,
            institution_type_raw TEXT,
            cluster_raw TEXT,
            category_raw TEXT,
            gender_raw TEXT,
            accommodation_raw TEXT,
            disability_type_raw TEXT,
            directory_json TEXT NOT NULL,
            profile_json TEXT,
            profile_status TEXT NOT NULL,
            directory_response_id INTEGER REFERENCES source_responses(id),
            profile_response_id INTEGER REFERENCES source_responses(id)
        );
        CREATE TABLE IF NOT EXISTS staged_combinations (
            combination_key TEXT PRIMARY KEY,
            pathway_raw TEXT,
            track_raw TEXT,
            code_raw TEXT,
            name_raw TEXT,
            raw_json TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS staged_relationships (
            portal_school_id TEXT NOT NULL,
            combination_key TEXT NOT NULL,
            pathway_raw TEXT,
            track_raw TEXT,
            code_raw TEXT,
            name_raw TEXT,
            raw_json TEXT NOT NULL,
            PRIMARY KEY(portal_school_id, combination_key),
            FOREIGN KEY(portal_school_id)
                REFERENCES staged_schools(portal_school_id)
        );
        CREATE TABLE IF NOT EXISTS fetch_failures (
            id INTEGER PRIMARY KEY,
            endpoint TEXT NOT NULL,
            parameters_json TEXT NOT NULL,
            failed_at TEXT NOT NULL,
            error TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS staging_issues (
            id INTEGER PRIMARY KEY,
            issue_type TEXT NOT NULL,
            portal_school_id TEXT,
            combination_key TEXT,
            details_json TEXT NOT NULL
        );
        """
    )
    connection.commit()


def _record_failure(
    connection: sqlite3.Connection,
    path: str,
    params: dict[str, Any],
    error: Exception,
) -> None:
    connection.execute(
        """
        INSERT INTO fetch_failures(endpoint, parameters_json, failed_at, error)
        VALUES (?, ?, ?, ?)
        """,
        (path, canonical_json(params), utc_now(), str(error)),
    )
    connection.commit()


def _source_response_id(
    connection: sqlite3.Connection, url: str, digest: str
) -> int | None:
    row = connection.execute(
        """
        SELECT id FROM source_responses
        WHERE endpoint = ? AND response_sha256 = ?
        ORDER BY id DESC LIMIT 1
        """,
        (url, digest),
    ).fetchone()
    return int(row[0]) if row else None


def fetch_and_stage(
    connection: sqlite3.Connection,
    client: PublicJsonClient,
    *,
    refresh: bool = False,
) -> dict[str, int]:
    """Build one staging snapshot while retaining source-response history."""
    connection.executescript(
        """
        DELETE FROM staged_relationships;
        DELETE FROM staged_combinations;
        DELETE FROM staged_schools;
        DELETE FROM staged_locations;
        DELETE FROM fetch_failures;
        DELETE FROM staging_issues;
        """
    )
    connection.commit()
    counts: Counter[str] = Counter()

    try:
        locations_doc, locations_meta = client.get_json(
            "/api/open/locations", refresh=refresh
        )
        locations = _extract_list(locations_doc, "locations")
    except (FetchError, ValueError) as exc:
        _record_failure(connection, "/api/open/locations", {}, exc)
        return dict(counts)

    locations_response_id = _source_response_id(
        connection,
        locations_meta["endpoint"],
        locations_meta["response_sha256"],
    )

    # Normalize IDs once, retain the first row, and never issue duplicate
    # directory requests for a repeated location ID.
    unique_locations: list[tuple[dict[str, Any], str]] = []
    seen_location_ids: set[str] = set()
    for location in locations:
        location_id = _location_id(location)
        if location_id is None:
            counts["locations_missing_id"] += 1
            continue
        if location_id in seen_location_ids:
            counts["duplicate_location_ids"] += 1
            continue
        seen_location_ids.add(location_id)
        unique_locations.append((location, location_id))
        connection.execute(
            """
            INSERT INTO staged_locations(
                portal_location_id, county_raw, sub_county_raw,
                raw_json, source_response_id
            ) VALUES (?, ?, ?, ?, ?)
            """,
            (
                location_id,
                get_field(location, "county"),
                get_field(location, "sub_county"),
                canonical_json(location),
                locations_response_id,
            ),
        )
        counts["locations"] += 1
    connection.commit()

    seen_school_ids: set[str] = set()
    for _location, location_id in unique_locations:
        params = {"location_id": location_id}
        try:
            schools_doc, schools_meta = client.get_json(
                "/api/open/senior-schools", params, refresh=refresh
            )
            schools = _extract_list(
                schools_doc, f"schools for location {location_id}"
            )
        except (FetchError, ValueError) as exc:
            _record_failure(
                connection, "/api/open/senior-schools", params, exc
            )
            counts["school_list_failures"] += 1
            continue

        schools_response_id = _source_response_id(
            connection,
            schools_meta["endpoint"],
            schools_meta["response_sha256"],
        )
        for school in schools:
            portal_id = _school_id(school)
            if portal_id is None:
                counts["schools_missing_id"] += 1
                continue
            if portal_id in seen_school_ids:
                counts["duplicate_directory_ids"] += 1
                continue
            seen_school_ids.add(portal_id)
            connection.execute(
                """
                INSERT INTO staged_schools(
                    portal_school_id, location_id, institution_name_raw,
                    institution_code_raw, knec_code_raw, county_raw,
                    sub_county_raw, region_raw, institution_type_raw,
                    cluster_raw, category_raw, gender_raw, accommodation_raw,
                    disability_type_raw, directory_json, profile_json,
                    profile_status, directory_response_id, profile_response_id
                ) VALUES (
                    ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,
                    NULL, 'pending', ?, NULL
                )
                """,
                (
                    portal_id,
                    location_id,
                    get_field(school, "institution_name", "name"),
                    get_field(school, "institution_code"),
                    get_field(school, "knec_code"),
                    get_field(school, "county"),
                    get_field(school, "sub_county"),
                    get_field(school, "region"),
                    get_field(school, "institution_type"),
                    get_field(school, "cluster"),
                    get_field(school, "category"),
                    get_field(school, "gender"),
                    get_field(
                        school, "accomodation_type", "accommodation_type"
                    ),
                    get_field(school, "disability_type"),
                    canonical_json(school),
                    schools_response_id,
                ),
            )
            counts["schools"] += 1
        connection.commit()

    school_rows = connection.execute(
        "SELECT portal_school_id FROM staged_schools ORDER BY portal_school_id"
    ).fetchall()

    for (portal_id,) in school_rows:
        params = {"school_id": portal_id}
        try:
            profile_doc, profile_meta = client.get_json(
                "/api/open/school-profile", params, refresh=refresh
            )
            entries = _combination_entries(profile_doc)
        except (FetchError, ValueError) as exc:
            _record_failure(
                connection, "/api/open/school-profile", params, exc
            )
            connection.execute(
                """
                UPDATE staged_schools SET profile_status = 'failed'
                WHERE portal_school_id = ?
                """,
                (portal_id,),
            )
            counts["profile_failures"] += 1
            connection.commit()
            continue

        profile_response_id = _source_response_id(
            connection,
            profile_meta["endpoint"],
            profile_meta["response_sha256"],
        )
        connection.execute(
            """
            UPDATE staged_schools
            SET profile_json = ?, profile_status = 'ok',
                profile_response_id = ?
            WHERE portal_school_id = ?
            """,
            (canonical_json(profile_doc), profile_response_id, portal_id),
        )
        counts["profiles_ok"] += 1

        for entry in entries:
            code = get_field(
                entry, "subject_combination_code", "combination_code"
            )
            name = get_field(
                entry,
                "subject_combination_name",
                "subject_combination",
                "combination_name",
            )
            pathway = get_field(entry, "pathway")
            track = get_field(entry, "track")
            identity = (
                code
                if code is not None and str(code).strip()
                else canonical_json(entry)
            )
            key = str(identity)
            current = {
                "pathway_raw": pathway,
                "track_raw": track,
                "code_raw": code,
                "name_raw": name,
            }

            prior = connection.execute(
                """
                SELECT pathway_raw, track_raw, code_raw, name_raw
                FROM staged_combinations WHERE combination_key = ?
                """,
                (key,),
            ).fetchone()
            if prior and any(
                prior[field] not in (None, "")
                and current[field] not in (None, "")
                and prior[field] != current[field]
                for field in current
            ):
                connection.execute(
                    """
                    INSERT INTO staging_issues(
                        issue_type, portal_school_id, combination_key,
                        details_json
                    ) VALUES (?, ?, ?, ?)
                    """,
                    (
                        "combination_definition_conflict",
                        portal_id,
                        key,
                        canonical_json(
                            {"first": dict(prior), "current": current}
                        ),
                    ),
                )

            prior_rel = connection.execute(
                """
                SELECT pathway_raw, track_raw, code_raw, name_raw
                FROM staged_relationships
                WHERE portal_school_id = ? AND combination_key = ?
                """,
                (portal_id, key),
            ).fetchone()
            if prior_rel and any(
                prior_rel[field] != current[field] for field in current
            ):
                connection.execute(
                    """
                    INSERT INTO staging_issues(
                        issue_type, portal_school_id, combination_key,
                        details_json
                    ) VALUES (?, ?, ?, ?)
                    """,
                    (
                        "duplicate_relationship_conflict",
                        portal_id,
                        key,
                        canonical_json(
                            {"first": dict(prior_rel), "current": current}
                        ),
                    ),
                )

            connection.execute(
                """
                INSERT OR IGNORE INTO staged_combinations(
                    combination_key, pathway_raw, track_raw, code_raw,
                    name_raw, raw_json
                ) VALUES (?, ?, ?, ?, ?, ?)
                """,
                (
                    key, pathway, track, code, name, canonical_json(entry)
                ),
            )
            cursor = connection.execute(
                """
                INSERT OR IGNORE INTO staged_relationships(
                    portal_school_id, combination_key, pathway_raw,
                    track_raw, code_raw, name_raw, raw_json
                ) VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    portal_id, key, pathway, track, code, name,
                    canonical_json(entry),
                ),
            )
            if cursor.rowcount:
                counts["relationships"] += 1
        connection.commit()

    return dict(counts)


def _readonly_production(path: Path) -> sqlite3.Connection:
    normalized = str(path.resolve()).replace("\\", "/")
    uri = f"file:{urllib.parse.quote(normalized)}?mode=ro"
    connection = sqlite3.connect(uri, uri=True)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA query_only = ON")
    return connection


def _table_exists(connection: sqlite3.Connection, table: str) -> bool:
    return connection.execute(
        "SELECT 1 FROM sqlite_master WHERE type='table' AND name=?",
        (table,),
    ).fetchone() is not None


def snapshot_counts(connection: sqlite3.Connection) -> dict[str, int]:
    """Return counts for the four tables used in snapshot comparisons."""
    result: dict[str, int] = {}
    for label, table in SNAPSHOT_TABLES.items():
        if _table_exists(connection, table):
            result[label] = int(
                connection.execute(
                    f'SELECT COUNT(*) FROM "{table}"'
                ).fetchone()[0]
            )
        else:
            result[label] = 0
    return result


def compare_snapshots(
    previous: dict[str, int] | None,
    current: dict[str, int],
    max_drop_percent: float,
) -> tuple[list[dict[str, Any]], list[str]]:
    """Compare snapshots and return rows plus drops requiring manual review."""
    if previous is None:
        return [], []

    rows: list[dict[str, Any]] = []
    problems: list[str] = []
    for name in SNAPSHOT_TABLES:
        old = int(previous.get(name, 0))
        new = int(current.get(name, 0))
        drop = max(0.0, ((old - new) / old) * 100.0) if old else 0.0
        rows.append(
            {"table": name, "previous": old, "current": new, "drop_percent": drop}
        )
        if old > 0 and drop > max_drop_percent:
            problems.append(
                f"{name.title()} count dropped by {drop:.1f}% "
                f"({old} to {new}), exceeding the {max_drop_percent:.1f}% "
                "review limit."
            )
    return rows, problems


def build_validation_report(
    connection: sqlite3.Connection,
    production_path: Path,
    counts: dict[str, int] | None = None,
    *,
    previous_counts: dict[str, int] | None = None,
    snapshot_comparison: list[dict[str, Any]] | None = None,
    max_drop_percent: float = DEFAULT_MAX_DROP_PERCENT,
) -> str:
    counts = counts or {}
    schools = connection.execute(
        "SELECT * FROM staged_schools ORDER BY portal_school_id"
    ).fetchall()
    locations = connection.execute(
        "SELECT county_raw, sub_county_raw FROM staged_locations"
    ).fetchall()
    combinations = connection.execute(
        "SELECT pathway_raw, track_raw, code_raw FROM staged_combinations"
    ).fetchall()
    relationship_total = connection.execute(
        "SELECT COUNT(*) FROM staged_relationships"
    ).fetchone()[0]
    failures = connection.execute(
        "SELECT endpoint, parameters_json, error FROM fetch_failures ORDER BY id"
    ).fetchall()
    issues = connection.execute(
        """
        SELECT issue_type, portal_school_id, combination_key, details_json
        FROM staging_issues ORDER BY issue_type, portal_school_id LIMIT 500
        """
    ).fetchall()

    county_counts = Counter(row["county_raw"] or "[missing]" for row in schools)
    subcounty_counts = Counter(
        (row["county_raw"] or "[missing]", row["sub_county_raw"] or "[missing]")
        for row in schools
    )
    path_track_counts = Counter(
        (row["pathway_raw"] or "[missing]", row["track_raw"] or "[missing]")
        for row in combinations
    )
    fields = (
        "institution_name_raw", "institution_code_raw", "knec_code_raw",
        "county_raw", "sub_county_raw", "region_raw", "institution_type_raw",
        "cluster_raw", "category_raw", "gender_raw", "accommodation_raw",
        "disability_type_raw",
    )
    missing = Counter()
    for row in schools:
        for field in fields:
            if row[field] is None or str(row[field]).strip() == "":
                missing[field.removesuffix("_raw")] += 1

    duplicate_candidates = Counter()
    for row in schools:
        name = (row["institution_name_raw"] or "").strip().casefold()
        county = (row["county_raw"] or "").strip().casefold()
        if name and county:
            duplicate_candidates[(name, county)] += 1
    duplicate_groups = [
        (name, county, number)
        for (name, county), number in duplicate_candidates.items()
        if number > 1
    ]

    production_counts: dict[str, Any] = {}
    production_codes: set[str] = set()
    production = None
    if production_path.exists():
        try:
            production = _readonly_production(production_path)
            for table in ("schools", "subject_combinations", "school_combinations"):
                if _table_exists(production, table):
                    production_counts[table] = production.execute(
                        f'SELECT COUNT(*) FROM "{table}"'
                    ).fetchone()[0]
            if _table_exists(production, "subject_combinations"):
                columns = {
                    row["name"]
                    for row in production.execute(
                        "PRAGMA table_info(subject_combinations)"
                    )
                }
                if "combination_code" in columns:
                    production_codes = {
                        str(row[0])
                        for row in production.execute(
                            """
                            SELECT combination_code FROM subject_combinations
                            WHERE combination_code IS NOT NULL
                            """
                        )
                    }
        except sqlite3.Error as exc:
            production_counts["read_error"] = str(exc)
        finally:
            if production is not None:
                production.close()

    staged_codes = {
        str(row["code_raw"])
        for row in combinations if row["code_raw"] is not None
    }
    incomplete_profiles = [
        row for row in schools if row["profile_status"] != "ok"
    ]

    lines = [
        "# KEMIS Staging Import Validation Report",
        "",
        f"**Generated:** {utc_now()}  ",
        f"**Importer version:** `{IMPORTER_VERSION}`  ",
        (
            "**Staging database:** "
            f"`{connection.execute('PRAGMA database_list').fetchone()[2]}`  "
        ),
        f"**Production database inspected read-only:** `{production_path.resolve()}`",
        "",
        "> This report describes staging data only. No production records or schema were changed.",
        "",
        "## Fetch totals",
        "",
        f"- Locations staged: {counts.get('locations', len(locations))}",
        f"- Schools staged: {counts.get('schools', len(schools))}",
        f"- Successful profiles: {counts.get('profiles_ok', sum(r['profile_status'] == 'ok' for r in schools))}",
        f"- Failed profiles: {counts.get('profile_failures', sum(r['profile_status'] == 'failed' for r in schools))}",
        f"- Combination definitions: {len(combinations)}",
        f"- School-combination relationships: {relationship_total}",
        f"- Recorded fetch failures: {len(failures)}",
        f"- Locations missing IDs: {counts.get('locations_missing_id', 0)}",
        f"- Duplicate location IDs: {counts.get('duplicate_location_ids', 0)}",
        f"- Schools missing IDs: {counts.get('schools_missing_id', 0)}",
        f"- Duplicate school IDs: {counts.get('duplicate_directory_ids', 0)}",
        "",
        "## Previous staging snapshot comparison",
        "",
        f"- Large-drop review limit: {max_drop_percent:.1f}%",
    ]
    if previous_counts is None:
        lines += [
            "- No previous staging snapshot was available; this import establishes the baseline.",
        ]
    else:
        lines += [
            "",
            "| Data | Previous | Current | Decrease |",
            "|---|---:|---:|---:|",
        ]
        for row in snapshot_comparison or []:
            lines.append(
                f"| {row['table']} | {row['previous']} | {row['current']} | "
                f"{row['drop_percent']:.1f}% |"
            )

    lines += [
        "",
        "## Schools by county",
        "",
        "| County (raw) | Schools |",
        "|---|---:|",
    ]
    lines.extend(
        f"| {markdown_cell(county)} | {number} |"
        for county, number in sorted(county_counts.items())
    )
    lines += [
        "",
        "## Schools by county and sub-county",
        "",
        "| County (raw) | Sub-county (raw) | Schools |",
        "|---|---|---:|",
    ]
    lines.extend(
        f"| {markdown_cell(county)} | {markdown_cell(subcounty)} | {number} |"
        for (county, subcounty), number in sorted(subcounty_counts.items())
    )
    lines += [
        "",
        "## Combinations by pathway and track",
        "",
        "| Pathway (raw) | Track (raw) | Distinct combinations |",
        "|---|---|---:|",
    ]
    lines.extend(
        f"| {markdown_cell(pathway)} | {markdown_cell(track)} | {number} |"
        for (pathway, track), number in sorted(path_track_counts.items())
    )
    lines += [
        "",
        "## Missing identifiers and fields",
        "",
        f"- Schools with missing official portal ID: {counts.get('schools_missing_id', 0)}",
        "",
        "| Field | Missing staged schools |",
        "|---|---:|",
    ]
    lines.extend(
        f"| `{field}` | {number} |" for field, number in sorted(missing.items())
    )
    lines += [
        "",
        "## Duplicate candidates",
        "",
        "Candidates are grouped by case-folded name and county for review only. No schools are merged based on names.",
        "",
        "| Name (normalized) | County (normalized) | Rows |",
        "|---|---|---:|",
    ]
    lines.extend(
        f"| {markdown_cell(name)} | {markdown_cell(county)} | {number} |"
        for name, county, number in sorted(duplicate_groups)
    )
    lines += [
        "",
        "## Existing database versus staged data",
        "",
        f"- Read-only production counts: `{canonical_json(production_counts)}`",
        f"- New combination-code candidates by exact code: {len(staged_codes - production_codes)}",
        f"- Production combination codes absent from this staged snapshot: {len(production_codes - staged_codes)}",
        "- Staged portal school IDs are NOT matched to production internal school IDs.",
        "- No automatic matching or promotion into production was performed.",
        "",
        "## Incomplete profiles and failures",
        "",
        f"- Incomplete/failed profile records: {len(incomplete_profiles)}",
    ]
    if incomplete_profiles:
        lines += ["", "| Portal school ID | Status |", "|---|---|"]
        lines.extend(
            f"| `{row['portal_school_id']}` | {row['profile_status']} |"
            for row in incomplete_profiles[:200]
        )
    if failures:
        lines += ["", "| Endpoint | Parameters | Error |", "|---|---|---|"]
        lines.extend(
            f"| `{markdown_cell(row['endpoint'])}` | "
            f"`{markdown_cell(row['parameters_json'])}` | "
            f"{markdown_cell(row['error'])} |"
            for row in failures[:500]
        )
    lines += [
        "",
        "## Relationship consistency and unresolved questions",
        "",
        "- Relationships are extracted only from each public school profile's `subjects` list.",
        "- No pathway, track, code, name, or relationship is inferred when source fields are absent.",
        f"- Conflicting combination definitions or repeated conflicting relationship rows: {len(issues)} issue records (up to 500 shown).",
        "- Raw source responses, endpoint, parameters, retrieval timestamp, importer version, and SHA-256 digest are retained in `source_responses`.",
        "- The source combination-by-track endpoint is not used to infer school-profile relationships.",
        "- The portal has not exposed a documented update date, full track catalogue, or bulk snapshot in the public surfaces inspected.",
    ]
    if issues:
        lines += [
            "",
            "| Issue | Portal school ID | Combination key | Details |",
            "|---|---|---|---|",
        ]
        lines.extend(
            f"| `{markdown_cell(row['issue_type'])}` | "
            f"`{markdown_cell(row['portal_school_id'])}` | "
            f"`{markdown_cell(row['combination_key'])}` | "
            f"`{markdown_cell(row['details_json'])}` |"
            for row in issues
        )
    return "\n".join(lines)


def run_import(
    staging_path: Path,
    production_path: Path,
    report_path: Path,
    *,
    refresh: bool = False,
    max_drop_percent: float = DEFAULT_MAX_DROP_PERCENT,
) -> dict[str, int]:
    """Build and validate a new snapshot before atomically replacing staging."""
    if not 0 <= max_drop_percent <= 100:
        raise ValueError("max_drop_percent must be between 0 and 100")

    staging_path = staging_path.resolve()
    production_path = production_path.resolve()
    report_path = report_path.resolve()
    if staging_path == production_path:
        raise ValueError(
            "staging database path must not be the production database path"
        )
    if staging_path == report_path or production_path == report_path:
        raise ValueError("database and report paths must be different")

    staging_path.parent.mkdir(parents=True, exist_ok=True)
    report_path.parent.mkdir(parents=True, exist_ok=True)
    fd, temporary_name = tempfile.mkstemp(
        prefix="kemis-staging-", suffix=".sqlite3", dir=staging_path.parent
    )
    os.close(fd)
    temporary_path = Path(temporary_name)
    connection: sqlite3.Connection | None = None

    try:
        connection = sqlite3.connect(temporary_path)
        connection.row_factory = sqlite3.Row
        previous_counts: dict[str, int] | None = None

        if staging_path.exists():
            previous = sqlite3.connect(staging_path)
            try:
                previous.backup(connection)
                # Capture before fetch_and_stage deletes the previous tables.
                if _table_exists(connection, "staged_locations"):
                    previous_counts = snapshot_counts(connection)
            finally:
                previous.close()

        initialize_staging(connection)
        client = PublicJsonClient(connection)
        counts = fetch_and_stage(connection, client, refresh=refresh)
        current_counts = snapshot_counts(connection)
        comparison, drop_problems = compare_snapshots(
            previous_counts, current_counts, max_drop_percent
        )

        failure_count = connection.execute(
            "SELECT COUNT(*) FROM fetch_failures"
        ).fetchone()[0]
        issue_count = connection.execute(
            "SELECT COUNT(*) FROM staging_issues"
        ).fetchone()[0]
        problems: list[str] = list(drop_problems)

        if counts.get("locations", 0) == 0:
            problems.append("No locations were staged.")
        if counts.get("schools", 0) == 0:
            problems.append("No schools were staged.")
        if counts.get("locations_missing_id", 0):
            problems.append("Some locations were missing official IDs.")
        if counts.get("duplicate_location_ids", 0):
            problems.append("Duplicate location IDs were encountered.")
        if counts.get("schools_missing_id", 0):
            problems.append("Some schools were missing official IDs.")
        if counts.get("duplicate_directory_ids", 0):
            problems.append("Duplicate school IDs were encountered.")
        if counts.get("school_list_failures", 0):
            problems.append("One or more school-directory requests failed.")
        if counts.get("profile_failures", 0):
            problems.append("One or more school-profile requests failed.")
        if counts.get("profiles_ok", 0) != counts.get("schools", 0):
            problems.append("Not every staged school has a successful profile.")
        if failure_count:
            problems.append(f"{failure_count} fetch failures were recorded.")
        if issue_count:
            problems.append(
                f"{issue_count} unresolved staging consistency issues were found."
            )

        report = build_validation_report(
            connection,
            production_path,
            counts,
            previous_counts=previous_counts,
            snapshot_comparison=comparison,
            max_drop_percent=max_drop_percent,
        )

        if problems:
            report = (
                "# IMPORT STATUS: INCOMPLETE — NOT PROMOTED\n\n"
                + "\n".join(f"- {problem}" for problem in problems)
                + "\n\n"
                + report
            )
            report_path.write_text(report, encoding="utf-8")
            raise RuntimeError(
                "Staging refresh was incomplete or requires review. "
                "The previous staging database was preserved. "
                f"See {report_path}"
            )

        connection.commit()
        connection.close()
        connection = None
        try:
            os.replace(temporary_path, staging_path)
        except OSError as exc:
            failure_report = (
                "# IMPORT STATUS: PROMOTION FAILED — NOT CONFIRMED\n\n"
                f"- The validated snapshot could not replace staging: {exc}\n"
                "- The previous staging database was not intentionally modified.\n\n"
                + report
            )
            report_path.write_text(failure_report, encoding="utf-8")
            raise RuntimeError(
                "Validated snapshot promotion failed. Check: "
                f"{report_path}"
            ) from exc

        report = report.replace(str(temporary_path), str(staging_path))
        report_path.write_text(
            "# IMPORT STATUS: COMPLETE — READY FOR REVIEW\n\n" + report,
            encoding="utf-8",
        )
        return counts

    finally:
        if connection is not None:
            connection.close()
        if temporary_path.exists():
            temporary_path.unlink()


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--staging-db", type=Path, default=DEFAULT_STAGING_PATH)
    parser.add_argument(
        "--production-db", type=Path, default=DEFAULT_PRODUCTION_PATH
    )
    parser.add_argument("--report", type=Path, default=DEFAULT_REPORT_PATH)
    parser.add_argument(
        "--refresh", action="store_true",
        help="ignore the 24-hour response cache",
    )
    parser.add_argument(
        "--max-drop-percent",
        type=float,
        default=DEFAULT_MAX_DROP_PERCENT,
        help=(
            "block promotion if any previous snapshot count decreases by "
            f"more than this percentage (default: {DEFAULT_MAX_DROP_PERCENT})"
        ),
    )
    args = parser.parse_args(argv)
    try:
        counts = run_import(
            args.staging_db,
            args.production_db,
            args.report,
            refresh=args.refresh,
            max_drop_percent=args.max_drop_percent,
        )
    except Exception as exc:
        print(f"Staging import stopped safely: {exc}", file=sys.stderr)
        return 1

    print(f"Staging database: {args.staging_db.resolve()}")
    print(f"Validation report: {args.report.resolve()}")
    print(f"Fetch totals: {canonical_json(counts)}")
    print("Production database was opened read-only and was not modified.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
