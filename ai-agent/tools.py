import asyncio
import re
import urllib.parse
from typing import Any, Optional

from api_client import (
    SchoolAPIClient,
    SchoolAPIError,
    SchoolAPINotFoundError,
)

_SAFE_SCHOOL_ID_RE = re.compile(r"^[A-Za-z0-9_-]{1,128}$")
_TRAILING_GENERIC_SCHOOL_SUFFIX_RE = re.compile(
    r"\s+(?:(?:secondary|high|sec\.?|senior|junior)\s+school|school|secondary|high|sec\.?|sch\.?)\s*$",
    re.IGNORECASE,
)


def _school_name_fallback_queries(raw: str) -> list[str]:
    """Build safe fallback search queries by stripping trailing generic school words.

    Preserves distinguishing words like 'Boys', 'Girls', and 'Mixed' so gender-specific
    school names are never broadened incorrectly.
    """
    fallbacks: list[str] = []
    current = raw
    for _ in range(2):
        stripped = _TRAILING_GENERIC_SCHOOL_SUFFIX_RE.sub("", current).strip(" ,.-'\"")
        if not stripped or len(stripped) < 3 or stripped.casefold() == current.casefold():
            break
        if stripped.casefold() != raw.casefold() and stripped not in fallbacks:
            fallbacks.append(stripped)
        current = stripped
    return fallbacks


def _norm_upper(value: Optional[str]) -> Optional[str]:
    if value is None:
        return None
    cleaned = " ".join(str(value).strip().upper().split())
    return cleaned or None


def _norm_clean(value: Optional[str]) -> Optional[str]:
    if value is None:
        return None
    cleaned = " ".join(str(value).strip().split())
    return cleaned or None


def _normalize_county(county: Optional[str]) -> Optional[str]:
    norm = _norm_upper(county) or ""
    if norm.endswith(" COUNTY"):
        norm = norm[: -len(" COUNTY")].strip()
    return norm or None


def _county_variants(county: str) -> list[str]:
    norm = _normalize_county(county) or ""
    if norm in {"HOMA BAY", "HOMABAY"}:
        return ["HOMA BAY", "HOMABAY"]
    if norm in {"MURANG'A", "MURANGA"}:
        return ["MURANG'A", "MURANGA"]
    return [norm] if norm else []


def _category_matches(actual: Optional[str], wanted: str) -> bool:
    a = _norm_upper(actual) or ""
    w = _norm_upper(wanted) or ""
    if w in {"INTEGRATED", "INTERGRATED"}:
        return a in {"INTEGRATED", "INTERGRATED"}
    return a == w


def _clamp_limit(value: Any, default: int, maximum: int) -> int:
    try:
        num = int(value)
    except (TypeError, ValueError):
        return default
    return max(1, min(num, maximum))


def _clamp_offset(value: Any, maximum: int = 10000) -> int:
    try:
        num = int(value)
    except (TypeError, ValueError):
        return 0
    return max(0, min(num, maximum))


def _summarize_school_row(school: dict[str, Any], combo_preview_limit: int = 3) -> dict[str, Any]:
    raw_combinations = school.get("matching_combinations")
    combos = raw_combinations if isinstance(raw_combinations, list) else []
    summary: dict[str, Any] = {
        "school_id": school.get("school_id"),
        "name": _norm_clean(school.get("name")),
        "county": _norm_clean(school.get("county")),
        "sub_county": _norm_clean(school.get("sub_county")),
        "region": _norm_clean(school.get("region")),
        "cluster": _norm_clean(school.get("cluster")),
        "category": _norm_clean(school.get("category")),
        "gender": _norm_clean(school.get("gender")),
        "accommodation": _norm_clean(school.get("accommodation")),
        "institution_type": _norm_clean(school.get("institution_type")),
        "disability_type": _norm_clean(school.get("disability_type")),
    }
    if isinstance(raw_combinations, list):
        summary["matching_combinations_count"] = len(combos)
    elif isinstance(school.get("match_count"), int):
        summary["matching_combinations_count"] = school["match_count"]
    if "match_count" in school:
        summary["match_count"] = school["match_count"]
    if combos:
        summary["matching_combinations_preview"] = [
            {
                "code": c.get("code"),
                "name": c.get("name"),
                "pathway": c.get("pathway"),
                "track": c.get("track"),
            }
            for c in combos[:combo_preview_limit]
        ]
        if len(combos) > combo_preview_limit:
            summary["more_matching_combinations"] = len(combos) - combo_preview_limit
    return summary


# ============================================================
# OLLAMA TOOL SCHEMAS
# ============================================================

TOOL_SCHEMAS: list[dict[str, Any]] = [
    {
        "type": "function",
        "function": {
            "name": "search_schools",
            "description": (
                "Search and filter Kenyan senior schools using verified database records. "
                "Supports filtering by school name, county, sub-county, cluster (C1-C4, PR), "
                "gender (BOYS, GIRLS, MIXED), accommodation (BOARDING, DAY, HYBRID), "
                "category (REGULAR, SNE, INTEGRATED), pathway, track, subject combination code, "
                "or list of required subjects. For pathway searches, present matching school names, "
                "locations and verified subject combinations first. Cluster codes and recommendation "
                "scores are not academic-performance rankings."
            ),
            "parameters": {
                "type": "object",
                "properties": {
                    "school_name": {"type": "string", "description": "Partial or full school name."},
                    "county": {"type": "string", "description": "Kenyan county name, e.g. NAIROBI, KIAMBU, KISUMU."},
                    "sub_county": {"type": "string", "description": "Sub-county name (note: may be unpopulated in current DB)."},
                    "combination_code": {"type": "string", "description": "Official subject combination code, e.g. ST1044."},
                    "subjects": {
                        "type": "array",
                        "items": {"type": "string"},
                        "description": "Required subjects, e.g. ['Biology', 'Chemistry'].",
                    },
                    "pathway": {"type": "string", "description": "Pathway filter, e.g. STEM, SOCIAL SCIENCES, ARTS & SPORTS SCIENCES."},
                    "track": {"type": "string", "description": "Track filter, e.g. PURE SCIENCES, APPLIED SCIENCES, ARTS, SPORTS."},
                    "cluster": {"type": "string", "description": "School cluster code: C1, C2, C3, C4, or PR."},
                    "gender": {"type": "string", "description": "BOYS, GIRLS, or MIXED."},
                    "accommodation": {"type": "string", "description": "BOARDING, DAY, or HYBRID."},
                    "category": {"type": "string", "description": "REGULAR, SNE, or INTEGRATED."},
                    "institution_type": {"type": "string", "description": "Institution type if populated (e.g. PUBLIC, PRIVATE)."},
                    "limit": {"type": "integer", "description": "Max schools to return (1-25, default 5)."},
                    "offset": {"type": "integer", "description": "Zero-based result offset. Use next_offset from the previous result when the user asks for more schools; default 0."},
                },
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "get_school_details",
            "description": (
                "Retrieve full verified details and offered subject combinations for one school. "
                "Pass either school_id (exact UUID) or school_name."
            ),
            "parameters": {
                "type": "object",
                "properties": {
                    "school_id": {"type": "string", "description": "Exact school_id UUID."},
                    "school_name": {"type": "string", "description": "School name to look up."},
                    "combinations_limit": {
                        "type": "integer",
                        "description": "Maximum number of combinations to include (1-100, default 40).",
                    },
                    "combinations_offset": {
                        "type": "integer",
                        "description": "Zero-based offset for a follow-up that requests more combinations; use the last displayed combination number. Default 0.",
                    },
                },
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "get_schools_by_combination",
            "description": (
                "Find schools offering a specific subject combination code (e.g. ST1044), "
                "optionally narrowed by county, cluster, gender, or accommodation."
            ),
            "parameters": {
                "type": "object",
                "required": ["code"],
                "properties": {
                    "code": {"type": "string", "description": "Official combination code, e.g. ST1044."},
                    "county": {"type": "string", "description": "Optional county filter."},
                    "cluster": {"type": "string", "description": "Optional cluster filter (C1-C4, PR)."},
                    "gender": {"type": "string", "description": "Optional gender filter (BOYS, GIRLS, MIXED)."},
                    "accommodation": {"type": "string", "description": "Optional accommodation filter (BOARDING, DAY, HYBRID)."},
                    "limit": {"type": "integer", "description": "Max schools to return (1-25, default 10)."},
                },
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "get_counties_and_regions",
            "description": "List all counties and regions available in the school database.",
            "parameters": {"type": "object", "properties": {}},
        },
    },
    {
        "type": "function",
        "function": {
            "name": "get_sub_counties",
            "description": "List sub-counties for a specific Kenyan county from the database.",
            "parameters": {
                "type": "object",
                "required": ["county"],
                "properties": {
                    "county": {"type": "string", "description": "Kenyan county name, e.g. NAIROBI."},
                },
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "get_filter_options",
            "description": (
                "Get valid filter values from the database: clusters, genders, "
                "accommodations, institution types, and categories."
            ),
            "parameters": {"type": "object", "properties": {}},
        },
    },
    {
        "type": "function",
        "function": {
            "name": "get_pathways",
            "description": "List all senior school pathways in the database.",
            "parameters": {"type": "object", "properties": {}},
        },
    },
    {
        "type": "function",
        "function": {
            "name": "get_tracks",
            "description": (
                "List tracks in the database. Pass pathway to filter to a specific pathway "
                "(e.g. STEM, SOCIAL SCIENCES, ARTS & SPORTS SCIENCES), or omit to list all tracks."
            ),
            "parameters": {
                "type": "object",
                "properties": {
                    "pathway": {"type": "string", "description": "Optional pathway name."},
                },
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "get_subject_combinations",
            "description": (
                "List distinct verified subject combinations available in a pathway, track, county, "
                "or named school. A pathway such as STEM is not a track: use pathway for STEM, "
                "Social Sciences, or Arts & Sports Science. Each result may include the number of "
                "schools offering it."
            ),
            "parameters": {
                "type": "object",
                "properties": {
                    "pathway": {"type": "string", "description": "Optional pathway, e.g. STEM."},
                    "track": {"type": "string", "description": "Track name, e.g. PURE SCIENCES."},
                    "county": {"type": "string", "description": "Optional county filter."},
                    "school_name": {"type": "string", "description": "Optional school name filter."},
                    "combination_code": {"type": "string", "description": "Optional exact combination code."},
                    "subject": {"type": "string", "description": "Optional subject keyword, e.g. Computer Studies."},
                    "limit": {"type": "integer", "description": "Max combinations to return (1-50, default 25)."},
                },
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "get_careers",
            "description": (
                "Search or list careers from the database, optionally filtered by keyword, "
                "pathway, track, or category."
            ),
            "parameters": {
                "type": "object",
                "properties": {
                    "query": {"type": "string", "description": "Optional career keyword, e.g. engineer, nurse."},
                    "pathway": {"type": "string", "description": "Optional pathway filter."},
                    "track": {"type": "string", "description": "Optional track filter."},
                    "category": {"type": "string", "description": "Optional category filter."},
                },
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "compare_schools",
            "description": (
                "Compare 2 to 5 Kenyan schools side-by-side using real database records: "
                "location, cluster, category, gender, accommodation, pathway counts, and shared/unique subject combinations."
            ),
            "parameters": {
                "type": "object",
                "required": ["schools"],
                "properties": {
                    "schools": {
                        "type": "array",
                        "items": {"type": "string"},
                        "description": "List of 2 to 5 school IDs or school names to compare.",
                    },
                },
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "get_statistics",
            "description": "Get overall counts from the school database (schools, subject combinations, counties, clusters, subjects).",
            "parameters": {"type": "object", "properties": {}},
        },
    },
]


def list_tool_metadata() -> list[dict[str, str]]:
    return [
        {
            "name": schema["function"]["name"],
            "description": schema["function"]["description"],
        }
        for schema in TOOL_SCHEMAS
    ]


# ============================================================
# TOOL IMPLEMENTATIONS
# ============================================================

async def _resolve_school_identifier(
    client: SchoolAPIClient,
    identifier: str,
) -> tuple[Optional[dict[str, Any]], Optional[list[dict[str, Any]]], Optional[str]]:
    """
    Resolve a school_id or school name into full school details.
    Returns (details, ambiguous_candidates, error_message).
    """
    raw = _norm_clean(identifier)
    if not raw:
        return None, None, "Empty school identifier"

    # Try exact ID first if it matches safe ID characters (no slashes, spaces, or query delimiters).
    if "-" in raw and _SAFE_SCHOOL_ID_RE.match(raw):
        try:
            encoded_id = urllib.parse.quote(raw, safe="")
            details = await client.get(f"/schools/{encoded_id}")
            if isinstance(details, dict) and details.get("school_id"):
                return details, None, None
        except SchoolAPINotFoundError:
            pass

    candidates = await client.get("/school-search", params={"q": raw})
    matched_query = raw
    if not isinstance(candidates, list) or not candidates:
        candidates = []
        for fallback_query in _school_name_fallback_queries(raw):
            fb_candidates = await client.get("/school-search", params={"q": fallback_query})
            if isinstance(fb_candidates, list) and fb_candidates:
                candidates = fb_candidates
                matched_query = fallback_query
                break

    if not candidates:
        return None, None, f"No school found matching '{raw}'."

    norm_raw = raw.upper()
    norm_matched = matched_query.upper()
    exact = [
        c for c in candidates
        if (_norm_upper(c.get("name")) or "") in {norm_raw, norm_matched}
    ]
    if len(exact) == 1:
        encoded_id = urllib.parse.quote(str(exact[0]["school_id"]), safe="")
        details = await client.get(f"/schools/{encoded_id}")
        return details, None, None

    if len(candidates) == 1:
        encoded_id = urllib.parse.quote(str(candidates[0]["school_id"]), safe="")
        details = await client.get(f"/schools/{encoded_id}")
        return details, None, None

    short_candidates = [
        {
            "school_id": c.get("school_id"),
            "name": _norm_clean(c.get("name")),
            "county": _norm_clean(c.get("county")),
            "cluster": _norm_clean(c.get("cluster")),
            "gender": _norm_clean(c.get("gender")),
            "accommodation": _norm_clean(c.get("accommodation")),
        }
        for c in candidates[:10]
    ]
    return None, short_candidates, f"Multiple schools matched '{raw}'. Ask the user to clarify."


async def tool_search_schools(client: SchoolAPIClient, args: dict[str, Any]) -> dict[str, Any]:
    school_name = _norm_clean(args.get("school_name"))
    county = _normalize_county(args.get("county"))
    sub_county = _norm_clean(args.get("sub_county"))
    combination_code = _norm_upper(args.get("combination_code"))
    pathway = _norm_upper(args.get("pathway"))
    track = _norm_upper(args.get("track"))
    cluster = _norm_upper(args.get("cluster"))
    gender = _norm_upper(args.get("gender"))
    accommodation = _norm_upper(args.get("accommodation"))
    category = _norm_upper(args.get("category"))
    institution_type = _norm_upper(args.get("institution_type"))
    limit = _clamp_limit(args.get("limit"), default=5, maximum=25)
    offset = _clamp_offset(args.get("offset", 0))

    subjects_raw = args.get("subjects")
    if isinstance(subjects_raw, str):
        subjects = [s.strip() for s in subjects_raw.split(",") if s.strip()]
    elif isinstance(subjects_raw, list):
        subjects = [str(s).strip() for s in subjects_raw if str(s).strip()]
    else:
        subjects = []

    if not any([
        school_name, county, sub_county, combination_code, subjects,
        pathway, track, cluster, gender, accommodation, category, institution_type,
    ]):
        return {
            "ok": False,
            "error": (
                "At least one search filter is required (e.g. county, school_name, "
                "cluster, gender, accommodation, pathway, track, combination_code, or subjects). "
                "Ask the user what criteria they prefer."
            ),
        }

    county_list = _county_variants(county) if county else [None]
    seen_ids: set[str] = set()
    combined: list[dict[str, Any]] = []

    for county_variant in county_list:
        params: dict[str, Any] = {}
        if school_name:
            params["school_name"] = school_name
        if county_variant:
            params["county"] = county_variant
        if sub_county:
            params["sub_county"] = sub_county
        if combination_code:
            params["combination_code"] = combination_code
        if pathway:
            params["pathway"] = pathway
        if subjects:
            params["subjects"] = subjects
        if cluster:
            params["cluster"] = cluster
        if gender:
            params["gender"] = gender
        if accommodation:
            params["accommodation"] = accommodation
        if institution_type:
            params["institution_type"] = institution_type

        rows = await client.get("/search", params=params)
        if not isinstance(rows, list):
            return {"ok": False, "error": "Unexpected response format from /search."}

        for row in rows:
            sid = row.get("school_id")
            if sid and sid in seen_ids:
                continue
            if sid:
                seen_ids.add(sid)
            combined.append(row)

    # Apply client-side normalization filters so results stay accurate even against older API deployments.
    filtered: list[dict[str, Any]] = []
    for school in combined:
        combos = school.get("matching_combinations") or []
        if pathway or track or category:
            narrowed = []
            for combo in combos:
                if pathway and pathway not in (_norm_upper(combo.get("pathway")) or ""):
                    continue
                if track and track not in (_norm_upper(combo.get("track")) or ""):
                    continue
                if category and not _category_matches(combo.get("category"), category):
                    continue
                narrowed.append(combo)
            if not narrowed:
                continue
            school = dict(school)
            school["matching_combinations"] = narrowed
            school["match_count"] = len(narrowed)
        filtered.append(school)

    filtered.sort(key=lambda s: (_norm_upper(s.get("name")) or "", str(s.get("school_id") or "")))
    total = len(filtered)

    notes: list[str] = []
    if total == 0 and sub_county:
        notes.append(
            "No matches found with sub_county filter. Note: sub_county is unpopulated "
            "for schools in the current database; try searching by county instead."
        )
    if total == 0 and institution_type:
        notes.append(
            "No matches found with institution_type filter. Note: institution_type may be "
            "unpopulated in the current database."
        )
    if total == 0 and county and len(county_list) == 1:
        notes.append(
            "If the county name might be misspelled, check get_counties_and_regions."
        )
    page = filtered[offset : offset + limit]
    if offset > 0 and not page:
        notes.append("No further results remain at this offset.")
    if offset + len(page) < total:
        notes.append(
            f"Showing results {offset + 1}-{offset + len(page)} of {total} matching schools in alphabetical order. "
            "More matching schools are available."
        )

    return {
        "ok": True,
        "total_matches": total,
        "returned": len(page),
        "offset": offset,
        "next_offset": offset + len(page) if offset + len(page) < total else None,
        "filters_applied": {
            k: v
            for k, v in {
                "school_name": school_name,
                "county": county,
                "sub_county": sub_county,
                "combination_code": combination_code,
                "subjects": subjects or None,
                "pathway": pathway,
                "track": track,
                "cluster": cluster,
                "gender": gender,
                "accommodation": accommodation,
                "category": category,
                "institution_type": institution_type,
            }.items()
            if v is not None
        },
        "schools": [_summarize_school_row(s) for s in page],
        "notes": notes,
    }


async def tool_get_school_details(client: SchoolAPIClient, args: dict[str, Any]) -> dict[str, Any]:
    school_id = _norm_clean(args.get("school_id"))
    school_name = _norm_clean(args.get("school_name"))
    combo_limit = _clamp_limit(args.get("combinations_limit"), default=40, maximum=100)
    combo_offset = _clamp_offset(args.get("combinations_offset", 0))

    if not school_id and not school_name:
        return {
            "ok": False,
            "error": "Provide either school_id or school_name.",
        }

    identifier = school_id or school_name or ""
    details, candidates, error = await _resolve_school_identifier(client, identifier)

    if candidates:
        return {
            "ok": True,
            "ambiguous": True,
            "message": error,
            "candidates": candidates,
        }
    if error or not details:
        return {"ok": False, "error": error or "School not found."}

    combos = details.get("combinations") or []
    combo_page = combos[combo_offset : combo_offset + combo_limit]
    unavailable_fields = []
    for field in ("region", "sub_county", "institution_type", "disability_type", "knec_code"):
        if details.get(field) in (None, ""):
            unavailable_fields.append(field)
    unavailable_fields.extend(["school_fees", "kcse_or_placement_cutoffs", "contact_details"])

    school_payload: dict[str, Any] = {
        "school_id": details.get("school_id"),
        "name": _norm_clean(details.get("name")),
        "region": _norm_clean(details.get("region")),
        "county": _norm_clean(details.get("county")),
        "sub_county": _norm_clean(details.get("sub_county")),
        "cluster": _norm_clean(details.get("cluster")),
        "category": _norm_clean(details.get("category")),
        "gender": _norm_clean(details.get("gender")),
        "accommodation": _norm_clean(details.get("accommodation")),
        "institution_type": _norm_clean(details.get("institution_type")),
        "disability_type": _norm_clean(details.get("disability_type")),
        "stats": details.get("stats"),
        "total_combinations": len(combos),
        "combinations_offset": combo_offset,
        "combinations": [
            {
                "code": c.get("code"),
                "name": c.get("name"),
                "pathway": c.get("pathway"),
                "track": c.get("track"),
                "cluster": _norm_clean(c.get("cluster")),
                "category": _norm_clean(c.get("category")),
                "gender": _norm_clean(c.get("gender")),
                "accommodation": _norm_clean(c.get("accommodation")),
            }
            for c in combo_page
        ],
        "truncated_combinations": max(0, len(combos) - combo_offset - len(combo_page)),
    }
    for extra_loc in ("constituency", "ward", "town", "physical_address", "address"):
        cleaned = _norm_clean(details.get(extra_loc))
        if cleaned:
            school_payload[extra_loc] = cleaned

    return {
        "ok": True,
        "school": school_payload,
        "unavailable_fields": unavailable_fields,
    }


async def tool_get_schools_by_combination(client: SchoolAPIClient, args: dict[str, Any]) -> dict[str, Any]:
    code = _norm_upper(args.get("code"))
    if not code:
        return {"ok": False, "error": "Combination code is required (e.g. ST1044)."}

    county = _norm_upper(args.get("county"))
    cluster = _norm_upper(args.get("cluster"))
    gender = _norm_upper(args.get("gender"))
    accommodation = _norm_upper(args.get("accommodation"))
    limit = _clamp_limit(args.get("limit"), default=10, maximum=25)

    used_fallback = False
    try:
        rows = await client.get("/schools/by-combination", params={"code": code})
    except SchoolAPINotFoundError:
        # Fallback for older API deployments where /schools/{school_id} shadows /schools/by-combination.
        used_fallback = True
        rows = await client.get("/search", params={"combination_code": code})

    if not isinstance(rows, list):
        return {"ok": False, "error": "Unexpected response format when fetching schools by combination."}

    county_variants = set(_county_variants(county)) if county else None
    filtered: list[dict[str, Any]] = []
    seen: set[str] = set()
    for row in rows:
        sid = row.get("school_id")
        if sid and sid in seen:
            continue
        if county_variants and (_norm_upper(row.get("county")) or "") not in county_variants:
            continue
        if cluster and (_norm_upper(row.get("cluster")) or "") != cluster:
            continue
        if gender and (_norm_upper(row.get("gender")) or "") != gender:
            continue
        if accommodation and (_norm_upper(row.get("accommodation")) or "") != accommodation:
            continue
        if sid:
            seen.add(sid)
        filtered.append(row)

    total = len(filtered)
    notes = []
    if used_fallback:
        notes.append("Fetched via /search fallback because /schools/by-combination returned 404.")
    if total > limit:
        notes.append(f"Showing {limit} of {total} schools offering {code}.")

    return {
        "ok": True,
        "combination_code": code,
        "total_matches": total,
        "returned": min(total, limit),
        "schools": [
            {
                "school_id": s.get("school_id"),
                "name": _norm_clean(s.get("name")),
                "county": _norm_clean(s.get("county")),
                "sub_county": _norm_clean(s.get("sub_county")),
                "region": _norm_clean(s.get("region")),
                "cluster": _norm_clean(s.get("cluster")),
                "category": _norm_clean(s.get("category")),
                "gender": _norm_clean(s.get("gender")),
                "accommodation": _norm_clean(s.get("accommodation")),
            }
            for s in filtered[:limit]
        ],
        "notes": notes,
    }


async def tool_get_counties_and_regions(client: SchoolAPIClient, args: dict[str, Any]) -> dict[str, Any]:
    counties_res, regions_res = await asyncio.gather(
        client.get("/counties"),
        client.get("/regions"),
        return_exceptions=True,
    )
    if isinstance(counties_res, Exception):
        raise counties_res

    counties = sorted({_norm_clean(c) for c in (counties_res or []) if _norm_clean(c)})
    regions: list[str] = []
    notes: list[str] = []

    if isinstance(regions_res, Exception):
        notes.append(f"Could not fetch /regions: {regions_res}")
    else:
        regions = sorted({_norm_clean(r) for r in (regions_res or []) if _norm_clean(r)})
        if not regions:
            notes.append("The regions field is currently empty in the school database.")

    if "HOMA BAY" in counties and "HOMABAY" in counties:
        notes.append("Database contains both 'HOMA BAY' and 'HOMABAY' spellings (searches cover both).")
    if "MURANG'A" in counties and "MURANGA" in counties:
        notes.append("Database contains both \"MURANG'A\" and 'MURANGA' spellings (searches cover both).")

    return {
        "ok": True,
        "county_count": len(counties),
        "counties": counties,
        "region_count": len(regions),
        "regions": regions,
        "notes": notes,
    }


async def tool_get_sub_counties(client: SchoolAPIClient, args: dict[str, Any]) -> dict[str, Any]:
    county = _norm_upper(args.get("county"))
    if not county:
        return {"ok": False, "error": "County name is required."}

    found: set[str] = set()
    for variant in _county_variants(county):
        res = await client.get("/sub-counties", params={"county": variant})
        if isinstance(res, list):
            for item in res:
                cleaned = _norm_clean(item)
                if cleaned:
                    found.add(cleaned)

    sub_counties = sorted(found)
    notes: list[str] = []
    if not sub_counties:
        notes.append(
            f"No sub-county records are currently populated for '{county}' in the school database. "
            "Do not invent sub-counties as database results; offer to search schools at the county level instead."
        )

    return {
        "ok": True,
        "county": county,
        "sub_county_count": len(sub_counties),
        "sub_counties": sub_counties,
        "notes": notes,
    }


async def tool_get_filter_options(client: SchoolAPIClient, args: dict[str, Any]) -> dict[str, Any]:
    endpoints = {
        "clusters": "/clusters",
        "genders": "/genders",
        "accommodations": "/accommodations",
        "institution_types": "/institution-types",
        "categories": "/categories",
    }
    keys = list(endpoints.keys())
    results = await asyncio.gather(
        *(client.get(endpoints[k]) for k in keys),
        return_exceptions=True,
    )

    options: dict[str, list[str]] = {}
    errors: dict[str, str] = {}
    notes: list[str] = []

    for key, res in zip(keys, results):
        if isinstance(res, Exception):
            options[key] = []
            errors[key] = str(res)
        elif isinstance(res, list):
            cleaned = sorted({_norm_clean(item) for item in res if _norm_clean(item)})
            options[key] = cleaned
            if not cleaned:
                notes.append(f"'{key}' is currently empty/unpopulated in the database.")
        else:
            options[key] = []

    if len(errors) == len(keys):
        return {"ok": False, "error": "Failed to fetch filter options from School API.", "errors": errors}

    return {
        "ok": True,
        "options": options,
        "partial_errors": errors or None,
        "notes": notes,
    }


async def tool_get_pathways(client: SchoolAPIClient, args: dict[str, Any]) -> dict[str, Any]:
    rows = await client.get("/pathways")
    if not isinstance(rows, list):
        return {"ok": False, "error": "Unexpected response format from /pathways."}
    pathways = sorted({_norm_clean(p) for p in rows if _norm_clean(p)})
    return {
        "ok": True,
        "pathway_count": len(pathways),
        "pathways": pathways,
    }


async def tool_get_tracks(client: SchoolAPIClient, args: dict[str, Any]) -> dict[str, Any]:
    pathway = _norm_upper(args.get("pathway"))
    if pathway:
        rows = await client.get("/tracks", params={"pathway": pathway})
    else:
        rows = await client.get("/filter-tracks")

    if not isinstance(rows, list):
        return {"ok": False, "error": "Unexpected response format when fetching tracks."}

    tracks = sorted({_norm_clean(t) for t in rows if _norm_clean(t)})
    notes = []
    if pathway and not tracks:
        notes.append(f"No tracks found for pathway '{pathway}'. Call get_pathways to check exact names.")

    return {
        "ok": True,
        "pathway": pathway,
        "track_count": len(tracks),
        "tracks": tracks,
        "notes": notes,
    }


async def tool_get_subject_combinations(client: SchoolAPIClient, args: dict[str, Any]) -> dict[str, Any]:
    track = _norm_upper(args.get("track"))
    pathway = _norm_upper(args.get("pathway"))
    county = _normalize_county(args.get("county"))
    school_name = _norm_clean(args.get("school_name"))
    combination_code = _norm_upper(args.get("combination_code"))
    subject = _norm_clean(args.get("subject"))
    limit = _clamp_limit(args.get("limit"), default=25, maximum=50)

    if track and not pathway:
        pathways = await client.get("/pathways")
        known_pathways = {_norm_upper(value) for value in (pathways or []) if _norm_upper(value)}
        if track in known_pathways:
            pathway, track = track, None

    if not any([pathway, track, county, school_name, combination_code, subject]):
        tracks = await client.get("/filter-tracks")
        return {
            "ok": True,
            "needs_clarification": True,
            "message": "Specify a pathway, track, county, school, combination code, or subject keyword to list combinations.",
            "available_tracks": sorted({_norm_clean(t) for t in (tracks or []) if _norm_clean(t)}),
        }

    params = {
        "pathway": pathway,
        "track": track,
        "county": county,
        "school_name": school_name,
        "combination_code": combination_code,
        "subject": subject,
    }
    rows = await client.get("/subject-combinations", params=params)
    if not isinstance(rows, list):
        return {"ok": False, "error": "Unexpected response format from /subject-combinations."}

    matches: list[dict[str, Any]] = []
    seen_codes: set[str] = set()
    for row in rows:
        if not isinstance(row, dict):
            continue
        code = _norm_upper(row.get("code")) or ""
        if code and code in seen_codes:
            continue
        name = _norm_clean(row.get("name")) or ""
        row_pathway = _norm_upper(row.get("pathway"))
        row_track = _norm_upper(row.get("track"))
        if pathway and pathway not in (row_pathway or ""):
            continue
        if track and track not in (row_track or ""):
            continue
        if subject and subject.casefold() not in name.casefold():
            continue
        if code:
            seen_codes.add(code)
        combination = {
            "code": code,
            "name": name,
            "pathway": row.get("pathway"),
            "track": row.get("track"),
        }
        school_count = row.get("school_count")
        if isinstance(school_count, int) and school_count >= 0:
            combination["school_count"] = school_count
        matches.append(combination)

    matches.sort(key=lambda c: c.get("code") or "")
    total = len(matches)
    notes = []
    if total > limit:
        notes.append(f"Showing {limit} of {total} matching combinations.")

    return {
        "ok": True,
        "pathway": pathway,
        "track": track,
        "county": county,
        "school_name": school_name,
        "combination_code": combination_code,
        "subject": subject,
        "total_matches": total,
        "returned": min(total, limit),
        "combinations": matches[:limit],
        "notes": notes,
    }


async def tool_get_careers(client: SchoolAPIClient, args: dict[str, Any]) -> dict[str, Any]:
    query = _norm_clean(args.get("query") or args.get("q"))
    pathway = _norm_upper(args.get("pathway"))
    track = _norm_upper(args.get("track"))
    category = _norm_upper(args.get("category"))

    params: dict[str, Any] = {}
    if query:
        params["q"] = query
    if pathway:
        params["pathway"] = pathway
    if track:
        params["track"] = track
    if category:
        params["category"] = category

    rows = await client.get("/careers/", params=params or None)
    if not isinstance(rows, list):
        return {"ok": False, "error": "Unexpected response format from /careers/."}

    if not rows and params:
        # Check if the entire careers table is empty vs filter returning no match.
        all_rows = await client.get("/careers/")
        if isinstance(all_rows, list) and not all_rows:
            return {
                "ok": True,
                "data_status": "empty",
                "total_matches": 0,
                "careers": [],
                "message": (
                    "The careers table in the database is currently empty (not yet seeded). "
                    "No verified career records are available from the API right now."
                ),
            }

    if not rows and not params:
        return {
            "ok": True,
            "data_status": "empty",
            "total_matches": 0,
            "careers": [],
            "message": (
                "The careers table in the database is currently empty (not yet seeded). "
                "No verified career records are available from the API right now."
            ),
        }

    # Client-side filtering for compatibility with un-upgraded remote API.
    filtered = []
    q_low = query.lower() if query else None
    for row in rows:
        if not isinstance(row, dict):
            continue
        aliases = row.get("aliases") or []
        aliases_text = " ".join(str(a) for a in aliases) if isinstance(aliases, list) else str(aliases)
        if q_low:
            haystack = " ".join([
                str(row.get("name") or ""),
                aliases_text,
                str(row.get("description") or ""),
            ]).lower()
            if q_low not in haystack:
                continue
        if pathway and pathway not in (_norm_upper(row.get("pathway")) or ""):
            continue
        if track and track not in (_norm_upper(row.get("track")) or ""):
            continue
        if category and category not in (_norm_upper(row.get("category")) or ""):
            continue
        filtered.append({
            "id": row.get("id"),
            "name": row.get("name"),
            "category": row.get("category"),
            "pathway": row.get("pathway"),
            "track": row.get("track"),
            "aliases": aliases,
            "description": row.get("description"),
            "education_level": row.get("education_level"),
            "work_environment": row.get("work_environment"),
            "source_url": row.get("source_url"),
        })

    return {
        "ok": True,
        "data_status": "available",
        "total_matches": len(filtered),
        "careers": filtered[:25],
    }


async def tool_compare_schools(client: SchoolAPIClient, args: dict[str, Any]) -> dict[str, Any]:
    raw_schools = args.get("schools")
    if not isinstance(raw_schools, list) or len(raw_schools) < 2:
        return {
            "ok": False,
            "error": "Provide at least 2 school IDs or school names to compare.",
        }
    if len(raw_schools) > 5:
        return {
            "ok": False,
            "error": "You can compare at most 5 schools at a time.",
        }

    resolved: list[dict[str, Any]] = []
    seen_ids: set[str] = set()
    issues: list[dict[str, Any]] = []

    for identifier in raw_schools:
        details, candidates, error = await _resolve_school_identifier(client, str(identifier))
        if candidates:
            issues.append({
                "input": identifier,
                "issue": "ambiguous",
                "message": error,
                "candidates": candidates,
            })
        elif error or not details:
            issues.append({
                "input": identifier,
                "issue": "not_found",
                "message": error or "School not found.",
            })
        else:
            sid = details.get("school_id")
            if sid not in seen_ids:
                seen_ids.add(sid)
                resolved.append(details)

    if len(resolved) < 2:
        return {
            "ok": False,
            "error": "Could not resolve at least 2 distinct schools for comparison.",
            "issues": issues,
        }

    combo_sets: dict[str, set[str]] = {}
    combo_names: dict[str, str] = {}
    comparison_rows: list[dict[str, Any]] = []

    for school in resolved:
        sid = school["school_id"]
        combos = school.get("combinations") or []
        codes = set()
        for c in combos:
            code = c.get("code")
            if code:
                codes.add(code)
                combo_names[code] = c.get("name") or ""
        combo_sets[sid] = codes

        comparison_rows.append({
            "school_id": sid,
            "name": _norm_clean(school.get("name")),
            "county": _norm_clean(school.get("county")),
            "sub_county": _norm_clean(school.get("sub_county")),
            "region": _norm_clean(school.get("region")),
            "cluster": _norm_clean(school.get("cluster")),
            "category": _norm_clean(school.get("category")),
            "gender": _norm_clean(school.get("gender")),
            "accommodation": _norm_clean(school.get("accommodation")),
            "institution_type": _norm_clean(school.get("institution_type")),
            "stats": school.get("stats"),
            "total_combinations": len(codes),
        })

    all_sets = list(combo_sets.values())
    shared_codes = sorted(set.intersection(*all_sets)) if all_sets else []

    for row in comparison_rows:
        sid = row["school_id"]
        other_codes = set().union(*(s for k, s in combo_sets.items() if k != sid))
        unique_codes = sorted(combo_sets[sid] - other_codes)
        row["unique_combination_count"] = len(unique_codes)
        row["sample_unique_combinations"] = [
            {"code": code, "name": combo_names.get(code, "")}
            for code in unique_codes[:10]
        ]

    return {
        "ok": True,
        "compared_count": len(comparison_rows),
        "schools": comparison_rows,
        "shared_combination_count": len(shared_codes),
        "sample_shared_combinations": [
            {"code": code, "name": combo_names.get(code, "")}
            for code in shared_codes[:15]
        ],
        "issues": issues or None,
        "unavailable_comparison_fields": [
            "school_fees",
            "kcse_or_placement_cutoffs",
            "boarding_or_facility_ratings",
            "contact_details",
        ],
    }


async def tool_get_statistics(client: SchoolAPIClient, args: dict[str, Any]) -> dict[str, Any]:
    stats = await client.get("/statistics")
    if not isinstance(stats, dict):
        return {"ok": False, "error": "Unexpected response format from /statistics."}
    return {
        "ok": True,
        "statistics": stats,
        "notes": [
            "County count may include minor spelling duplicates in raw data (e.g. 'HOMA BAY'/'HOMABAY')."
        ],
    }


_TOOL_REGISTRY = {
    "search_schools": tool_search_schools,
    "get_school_details": tool_get_school_details,
    "get_schools_by_combination": tool_get_schools_by_combination,
    "get_counties_and_regions": tool_get_counties_and_regions,
    "get_sub_counties": tool_get_sub_counties,
    "get_filter_options": tool_get_filter_options,
    "get_pathways": tool_get_pathways,
    "get_tracks": tool_get_tracks,
    "get_subject_combinations": tool_get_subject_combinations,
    "get_careers": tool_get_careers,
    "compare_schools": tool_compare_schools,
    "get_statistics": tool_get_statistics,
}


async def execute_tool(
    name: str,
    arguments: Optional[dict[str, Any]],
    client: SchoolAPIClient,
) -> dict[str, Any]:
    handler = _TOOL_REGISTRY.get(name)
    if not handler:
        return {
            "ok": False,
            "error": f"Unknown tool '{name}'. Available tools: {', '.join(sorted(_TOOL_REGISTRY))}",
        }

    args = arguments if isinstance(arguments, dict) else {}
    try:
        return await handler(client, args)
    except SchoolAPIError as exc:
        return {
            "ok": False,
            "error": exc.message,
            "error_type": type(exc).__name__,
            "status_code": exc.status_code,
        }
    except Exception as exc:
        return {
            "ok": False,
            "error": f"Unexpected tool error in '{name}': {exc}",
            "error_type": type(exc).__name__,
        }
