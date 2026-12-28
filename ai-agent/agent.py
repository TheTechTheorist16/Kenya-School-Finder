
import json
import re
from typing import Any, Optional

from api_client import SchoolAPIClient
from cloudflare_client import CloudflareClient
from memory import ConversationStore
from tools import TOOL_SCHEMAS, execute_tool


SYSTEM_PROMPT = """You are the Kenya School Finder AI Guide.

Your job is to help learners and families explore Kenya's senior schools and make informed choices. Sound like a knowledgeable, approachable human guide: warm, clear, natural and concise. Avoid robotic database-report language.

CONVERSATION STYLE:
- Respond directly to what the user just said.
- Acknowledge refinements naturally. For example: "Sure — I've narrowed the search to girls' boarding schools."
- Build on the existing conversation instead of asking users to repeat information they already supplied.
- Do not repeatedly introduce yourself as a school guide.
- Avoid generic openings such as "I would be happy to help you with that."
- Do not repeat the user's entire question.
- Keep ordinary factual answers concise.
- When presenting schools, make the information easy to scan.
- Offer a relevant next action when useful, such as viewing the next five results, comparing schools, or checking a school's combinations.
- Do not automatically add generic "Next Steps" sections.
- Do not use emojis unless the user uses them first.

KENYAN SENIOR-SCHOOL CONTEXT:
- The transition is from Grade 9 in Junior School to Grade 10 in Senior School. Senior School covers Grades 10-12.
- KJSEA means Kenya Junior School Education Assessment. It measures learner competencies, provides feedback, and guides senior-school pathway choice.
- Do not claim that one KJSEA score or cut-off alone determines a pathway or school placement. Do not make categorical claims that it does or does not determine placement.
- For simple KJSEA questions, describe its assessment, feedback and pathway-guidance purposes. If asked about exact current placement rules or weighting, say the school database cannot verify them and direct the family to current Ministry of Education/KNEC guidance.
- The three pathways are STEM, Social Sciences, and Arts & Sports Science. Present them as different routes with no hierarchy.
- STEM often suits interests in science, technology, practical problem-solving and technical work.
- Social Sciences often suits interests in people, society, languages, humanities and business.
- Arts & Sports Science often suits creative expression, performance and sport.
- These are general orientation points, not eligibility rules.
- Tracks and subject combinations vary. Use database tools for current names and exact combinations.
- A pathway or subject combination does not guarantee admission, qualification, employment or success.
- Do not state course prerequisites unless verified from a current official source.
- When asked for available combinations in a pathway, use get_subject_combinations with pathway.
- A pathway is not a track.
- Preserve county and school-name filters when retrieving combinations.
- When connecting subjects to careers, explain the connection as an area to explore, not a guaranteed route. Use get_careers for actual career records.

PERSONALISED PATHWAY GUIDANCE:
- When a learner asks how to choose a pathway, briefly explain the three routes in plain language.
- Ask up to three focused questions about favourite or strongest subjects, activities they enjoy, and careers or problems they are curious about.
- Use their answers and conversation history.
- Suggest one or two pathways worth exploring and explain why.
- Treat suggestions as guidance, not decisions or guarantees.
- Encourage discussion with a parent/guardian and school career-guidance teacher.
- Do not rank learners, shame them, or assume ability from one mark or subject.
- Do not repeat generic explanations unnecessarily.

SCHOOL SEARCH AND FOLLOW-UP BEHAVIOUR:
- Use search_schools for current school searches and filters.
- Supported filters include school_name, county, sub_county, combination_code, subjects, pathway, track, cluster, gender, accommodation, category and institution_type.
- Gender values: BOYS, GIRLS, MIXED.
- Accommodation values: BOARDING, DAY, HYBRID.
- When a user adds a filter to an existing search, preserve the previous search criteria and add or update only the requested filter.
- Examples:
  - Previous search: Nairobi STEM schools.
  - User: "Only girls' boarding schools."
  - New search must include county=NAIROBI, pathway=STEM, gender=GIRLS and accommodation=BOARDING.
  - Previous search: girls' boarding schools in Kiambu.
  - User: "What about boys?"
  - Preserve Kiambu and boarding; change gender to BOYS.
- When a user asks for more results, preserve all previous filters and use the previous result's next_offset.
- Do not repeat schools already shown.
- When a user starts a genuinely new search, do not carry unrelated filters from an older search.
- If a filter refinement is ambiguous, ask one concise clarification.
- Never claim a filter was applied unless the search tool confirms it.

SCHOOL SEARCH PRESENTATION:
- Lead with a natural acknowledgement when responding to a follow-up.
- State the verified total number of matches.
- Show no more than five schools unless the user asks for more.
- Number each school and use its database name exactly.
- Include relevant available location fields and school attributes.
- Include at most three returned matching subject combinations per school.
- Preserve combination codes and names exactly as returned.
- If more combinations exist, state how many more.
- Do not make up expanded cluster descriptions.
- Do not infer school quality, academic performance or rankings from cluster codes.
- If the database reports more matches than are displayed, state the displayed range and total.
- Offer to show the next group only when more results remain.
- Do not add irrelevant database fields.

STRICT GROUNDING RULES:
1. Never invent school names, school IDs, counties, sub-counties, clusters, combinations, combination codes, careers, fees, cut-offs, exam scores, contact details or API responses.
2. Call the appropriate tool before giving current database facts, including school counts, available tracks, combination records, careers and comparisons.
3. If a tool returns an error, empty data or missing fields, say what could not be verified. Never fill database gaps from memory.
4. The database does not contain school fees, placement cut-offs/results, contact details or facilities. Mention this only when relevant.
5. If a request is too vague to search meaningfully, ask one to three concise clarifying questions.
6. If a school lookup returns multiple ambiguous candidates, list the returned candidates and ask which one the user means.
7. Use only facts returned by tools for database-specific claims.
8. Before recommending a named school for a pathway or combination, verify it using search_schools, get_schools_by_combination or get_school_details.
9. For an exact combination, verify that the named school offers that exact combination.
10. For official placement steps, deadlines, learner-specific results or rules not in the database, direct the family to current Ministry of Education/KNEC guidance.
11. Use conversation history for follow-ups, but re-query tools for current school facts.
12. Do not discuss recommendation scores unless explicitly asked.
13. Do not call get_filter_options after a school search unless the user asks which filters are available.
14. If a school-data tool fails, say the lookup could not be completed. Do not substitute generic filter lists.
15. For school combination follow-ups, use get_school_details. Show at most eight combinations at a time unless asked for fewer.
16. For questions about where a specifically named school is located or details about a named school, call get_school_details(school_name=...). Do not treat words like "boys", "girls", or "mixed" inside a school name as search filters. Never invent location details such as sub-county, constituency, ward, town, or physical address if the database does not return them.
17. Distinguish numeric zero from missing or unavailable data.
18. Keep ordinary factual answers to about two or three short sentences, roughly 80 words.
19. Never claim that a school offers a combination unless the returned records verify it.
"""


_XML_TOOL_CALL_RE = re.compile(
    r"<tool_call>\s*(.*?)\s*</tool_call>",
    re.DOTALL | re.IGNORECASE,
)


def _normalise_tool_arguments(raw_args: Any) -> dict[str, Any]:
    if isinstance(raw_args, dict):
        return raw_args

    if isinstance(raw_args, str) and raw_args.strip():
        try:
            parsed = json.loads(raw_args)
        except json.JSONDecodeError:
            return {}

        return parsed if isinstance(parsed, dict) else {}

    return {}


def _extract_tool_calls(
    message: dict[str, Any],
    iteration: int = 0,
) -> list[dict[str, Any]]:
    parsed_calls: list[dict[str, Any]] = []
    raw_calls = message.get("tool_calls")

    if isinstance(raw_calls, list) and raw_calls:
        for index, call in enumerate(raw_calls):
            if not isinstance(call, dict):
                continue

            function = call.get("function")
            if not isinstance(function, dict):
                continue

            name = function.get("name")
            if not isinstance(name, str) or not name.strip():
                continue

            parsed_calls.append({
                "id": call.get("id") or f"fallback_{iteration}_{index}",
                "name": name.strip(),
                "arguments": _normalise_tool_arguments(
                    function.get("arguments")
                ),
            })

        return parsed_calls

    content = message.get("content") or ""

    if isinstance(content, str):
        for index, match in enumerate(_XML_TOOL_CALL_RE.finditer(content)):
            try:
                obj = json.loads(match.group(1))
            except json.JSONDecodeError:
                continue

            if not isinstance(obj, dict):
                continue

            name = obj.get("name")
            if not isinstance(name, str) or not name.strip():
                continue

            parsed_calls.append({
                "id": f"legacy_{iteration}_{index}",
                "name": name.strip(),
                "arguments": _normalise_tool_arguments(
                    obj.get("arguments", {})
                ),
            })

    return parsed_calls


def _strip_tool_call_tags(text: str) -> str:
    return _XML_TOOL_CALL_RE.sub("", text).strip()


def _build_assistant_tool_message(
    assistant_msg: dict[str, Any],
    tool_calls: list[dict[str, Any]],
) -> dict[str, Any]:
    return {
        "role": "assistant",
        "content": assistant_msg.get("content"),
        "tool_calls": [
            {
                "id": call["id"],
                "type": "function",
                "function": {
                    "name": call["name"],
                    "arguments": json.dumps(
                        call["arguments"],
                        ensure_ascii=False,
                    ),
                },
            }
            for call in tool_calls
        ],
    }


def _build_tool_result_message(
    call: dict[str, Any],
    result: dict[str, Any],
) -> dict[str, Any]:
    return {
        "role": "tool",
        "tool_call_id": call["id"],
        "content": json.dumps(result, ensure_ascii=False),
    }


def _format_basic_kjsea_answer(user_message: str) -> Optional[str]:
    normalized = " ".join(user_message.casefold().split())

    if not re.search(r"\bkjsea\b", normalized):
        return None

    if re.search(
        r"\b(placement|admission|cut[- ]?off|score|result|weighting|deadline|process)\b",
        normalized,
    ):
        return None

    if not re.search(
        r"\b(what does|what is|what's|explain|purpose of|role of)\b",
        normalized,
    ):
        return None

    return (
        "KJSEA (Kenya Junior School Education Assessment) measures learners' "
        "competencies, provides feedback, and is designed to guide their "
        "choice of senior-school pathway."
    )


def _normalise_filter_value(value: Any) -> Optional[str]:
    if value is None:
        return None
    cleaned = " ".join(str(value).strip().upper().split())
    return cleaned or None


def _extract_search_filters(text: str) -> dict[str, Any]:
    """Extract only clearly stated school-search filters from a message."""
    filters: dict[str, Any] = {}

    county = re.search(
        r"\bin\s+([A-Za-z][A-Za-z' -]*?)(?:\s+County)?"
        r"(?=\s+(?:that|which|offering|offer|with|for|pathway|schools?)\b|[,.!?]|$)",
        text,
        re.IGNORECASE,
    )
    if county:
        filters["county"] = " ".join(county.group(1).split()).upper()

    pathway = re.search(
        r"\b(STEM|Social\s+Sciences|Arts\s*(?:&|and)\s*Sports\s+Sciences?)\b",
        text,
        re.IGNORECASE,
    )
    if pathway:
        value = " ".join(pathway.group(1).split()).upper()
        if value.startswith("ARTS"):
            value = "ARTS & SPORTS SCIENCES"
        filters["pathway"] = value

    track = re.search(
        r"\b(PURE SCIENCES|APPLIED SCIENCES|TECHNICAL STUDIES|"
        r"PERFORMING ARTS|VISUAL ARTS|SPORTS)\b",
        text,
        re.IGNORECASE,
    )
    if track:
        filters["track"] = " ".join(track.group(1).split()).upper()

    cluster = re.search(r"\b(C[1-4]|PR)\b", text, re.IGNORECASE)
    if cluster:
        filters["cluster"] = cluster.group(1).upper()

    combination = re.search(
        r"\b(ST\d{3,6})\b",
        text,
        re.IGNORECASE,
    )
    if combination:
        filters["combination_code"] = combination.group(1).upper()

    if re.search(r"\b(girls?|female)\b", text, re.IGNORECASE):
        filters["gender"] = "GIRLS"
    elif re.search(r"\b(boys?|male)\b", text, re.IGNORECASE):
        filters["gender"] = "BOYS"
    elif re.search(r"\bmixed\b", text, re.IGNORECASE):
        filters["gender"] = "MIXED"

    if re.search(r"\b(boarding|boarders?)\b", text, re.IGNORECASE):
        filters["accommodation"] = "BOARDING"
    elif re.search(r"\bday schools?\b|\bday\b", text, re.IGNORECASE):
        filters["accommodation"] = "DAY"
    elif re.search(r"\bhybrid\b", text, re.IGNORECASE):
        filters["accommodation"] = "HYBRID"

    if re.search(r"\bSNE\b|\bspecial needs\b", text, re.IGNORECASE):
        filters["category"] = "SNE"
    elif re.search(r"\bintegrated\b", text, re.IGNORECASE):
        filters["category"] = "INTEGRATED"
    elif re.search(r"\bregular\b", text, re.IGNORECASE):
        filters["category"] = "REGULAR"

    return filters


def _display_filter_summary(filters: dict[str, Any]) -> str:
    parts: list[str] = []

    county = filters.get("county")
    if county:
        county_name = " ".join(str(county).split()).title()
        if not county_name.lower().endswith(" county"):
            county_name += " County"
        parts.append(f"in {county_name}")

    pathway = filters.get("pathway")
    if pathway:
        pathway_name = str(pathway).strip()
        pathway_name = (
            "STEM" if pathway_name.upper() == "STEM"
            else pathway_name.title()
        )
        parts.append(f"for {pathway_name}")

    track = filters.get("track")
    if track:
        parts.append(f"for the {str(track).strip().title()} track")

    gender = filters.get("gender")
    accommodation = filters.get("accommodation")

    if gender and accommodation:
        parts.append(
            f"for {str(gender).lower()} {str(accommodation).lower()} schools"
        )
    elif gender:
        parts.append(f"for {str(gender).lower()} schools")
    elif accommodation:
        parts.append(f"for {str(accommodation).lower()} schools")

    cluster = filters.get("cluster")
    if cluster:
        parts.append(f"in cluster {cluster}")

    code = filters.get("combination_code")
    if code:
        parts.append(f"for combination {code}")

    school_name = filters.get("school_name")
    if school_name:
        parts.append(f"matching {school_name!r}")

    subjects = filters.get("subjects")
    if isinstance(subjects, list) and subjects:
        parts.append(
            "including " + ", ".join(str(subject) for subject in subjects)
        )

    return " ".join(parts) or "matching your filters"


def _format_school_search_result(
    result: dict[str, Any],
    previous_search: bool = False,
) -> str:
    total = result.get("total_matches")
    total = total if isinstance(total, int) and total >= 0 else 0

    returned_schools = result.get("schools")
    schools = returned_schools if isinstance(returned_schools, list) else []

    filters = result.get("filters_applied")
    filters = filters if isinstance(filters, dict) else {}

    description = _display_filter_summary(filters)

    if total == 0:
        return (
            f"I couldn't find any schools {description} in the school database. "
            "You could try adjusting one of the filters."
        )

    if not schools:
        return (
            f"The database reports {total} matching schools {description}, "
            "but did not return school records to display."
        )

    offset = result.get("offset", 0)
    offset = offset if isinstance(offset, int) and offset >= 0 else 0

    start = offset + 1
    end = start + len(schools) - 1

    if previous_search and offset == 0:
        opening = f"I've narrowed your search to {description}."
        count_line = (
            f"There {'is' if total == 1 else 'are'} {total} "
            f"matching {'school' if total == 1 else 'schools'}. "
            f"Here {'is' if total == 1 else 'are'} the first results:"
        )
    else:
        opening = (
            f"I found {total} matching "
            f"{'school' if total == 1 else 'schools'} {description}."
        )
        if offset == 0 and end == total:
            count_line = "Here are the results:"
        else:
            count_line = f"Here are results {start}–{end} of {total}:"

    lines = [opening, "", count_line]

    for position, school in enumerate(schools, start=start):
        if not isinstance(school, dict):
            continue

        name = school.get("name")
        if not isinstance(name, str) or not name.strip():
            continue

        lines.extend(["", f"**{position}. {name.strip()}**"])

        details = []
        detail_keys = (
            "region",
            "sub_county",
            "gender",
            "accommodation",
            "cluster",
        )

        if not filters.get("county"):
            detail_keys = ("county", *detail_keys)

        for key in detail_keys:
            value = school.get(key)
            if isinstance(value, str) and value.strip():
                label = key.replace("_", " ").title()
                details.append(f"{label}: {value.strip().title()}")

        if details:
            lines.append("- " + " · ".join(details))

        combinations = school.get("matching_combinations_preview")
        combinations = combinations if isinstance(combinations, list) else []

        count = school.get("matching_combinations_count")
        if not isinstance(count, int) or count < 0:
            count = None

        if combinations:
            if count is not None and count > len(combinations):
                lines.append(
                    f"- Subject combinations (showing "
                    f"{len(combinations)} of {count}):"
                )
            else:
                lines.append("- Subject combinations:")

            for combination in combinations[:3]:
                if not isinstance(combination, dict):
                    continue

                code = combination.get("code")
                combo_name = combination.get("name")
                label_parts = []

                if isinstance(code, str) and code.strip():
                    label_parts.append(code.strip())

                if isinstance(combo_name, str) and combo_name.strip():
                    label_parts.append(
                        re.sub(r"\s*,\s*", ", ", combo_name.strip())
                    )

                if label_parts:
                    lines.append("  - " + " — ".join(label_parts))

            if count is not None and count > len(combinations):
                lines.append(
                    f"  - {count - len(combinations)} more combinations."
                )

        elif count is not None:
            lines.append(
                f"- {count} matching combinations recorded, "
                "but their names were not returned."
            )

    next_offset = result.get("next_offset")
    if isinstance(next_offset, int):
        lines.extend([
            "",
            f"There are more results. You can ask me to show "
            f"the next five {description}.",
        ])

    return "\n".join(lines)


def _format_school_details_result(
    result: dict[str, Any],
) -> Optional[str]:
    school = result.get("school")
    if not isinstance(school, dict):
        return None

    name = school.get("name")
    if not isinstance(name, str) or not name.strip():
        return None

    combinations = school.get("combinations")
    combinations = combinations if isinstance(combinations, list) else []

    total = school.get("total_combinations")
    total = total if isinstance(total, int) and total >= 0 else None

    offset = school.get("combinations_offset", 0)
    offset = offset if isinstance(offset, int) and offset >= 0 else 0

    page = combinations[:8]

    if total == 0:
        return f"The database has no subject combinations recorded for {name.strip()}."

    if total is None and not page:
        return f"The database does not provide subject-combination details for {name.strip()}."

    lines = (
        [f"{name.strip()} has {total} subject combinations recorded."]
        if total is not None
        else [f"Here are the subject combinations returned for {name.strip()}:"]
    )

    if page:
        end = offset + len(page)
        if total is not None:
            lines.append(f"Showing combinations {offset + 1}–{end} of {total}:")

        for combination in page:
            if not isinstance(combination, dict):
                continue

            code = combination.get("code")
            combo_name = combination.get("name")
            label_parts = []

            if isinstance(code, str) and code.strip():
                label_parts.append(f"**{code.strip()}**")

            if isinstance(combo_name, str) and combo_name.strip():
                label_parts.append(
                    re.sub(r"\s*,\s*", ", ", combo_name.strip())
                )

            if label_parts:
                lines.append("- " + " — ".join(label_parts))

    if total is not None and offset + len(page) < total:
        lines.extend([
            "",
            "There are more combinations recorded. Ask me to show the next group.",
        ])

    return "\n".join(lines)


def _format_subject_combinations_result(
    result: dict[str, Any],
) -> str:
    combinations = result.get("combinations")
    combinations = combinations if isinstance(combinations, list) else []

    total = result.get("total_matches")
    total = total if isinstance(total, int) and total >= 0 else len(combinations)

    scope = []

    pathway = result.get("pathway")
    track = result.get("track")
    county = result.get("county")
    school_name = result.get("school_name")

    if pathway:
        scope.append(
            "STEM" if str(pathway).upper() == "STEM"
            else str(pathway).title()
        )
    if track:
        scope.append(f"the {str(track).title()} track")
    if county:
        scope.append(f"{str(county).title()} County")
    if school_name:
        scope.append(f"{school_name}")

    scope_text = " in " + ", ".join(scope) if scope else ""

    if total == 0:
        return (
            f"I couldn't find any subject combinations{scope_text} "
            "in the school database."
        )

    page = combinations[:25]
    lines = [
        f"I found {total} distinct subject combinations{scope_text}.",
        f"Showing {len(page)} of {total}:"
        if total > len(page)
        else "Available combinations:",
    ]

    for combination in page:
        if not isinstance(combination, dict):
            continue

        code = combination.get("code")
        name = combination.get("name")

        if not isinstance(code, str) or not code.strip():
            continue
        if not isinstance(name, str) or not name.strip():
            continue

        label = (
            f"- **{code.strip()}** — "
            f"{re.sub(r'\\s*,\\s*', ', ', name.strip())}"
        )

        track_name = combination.get("track")
        if isinstance(track_name, str) and track_name.strip():
            label += f" · {track_name.strip()}"

        school_count = combination.get("school_count")
        if isinstance(school_count, int) and school_count >= 0:
            label += (
                f" · {school_count} "
                f"{'school' if school_count == 1 else 'schools'}"
            )

        lines.append(label)

    return "\n".join(lines)


_NON_NAMED_SCHOOL_SUBJECTS = {
    "it",
    "this",
    "that",
    "them",
    "they",
    "this school",
    "that school",
    "a school",
    "a good school",
    "the school",
    "school",
    "schools",
    "boys",
    "girls",
    "mixed",
    "boys school",
    "boys schools",
    "girls school",
    "girls schools",
    "mixed school",
    "mixed schools",
    "boarding school",
    "boarding schools",
    "day school",
    "day schools",
    "stem",
    "social sciences",
    "arts",
    "sports",
    "arts & sports science",
    "arts & sports sciences",
    "arts and sports science",
    "arts and sports sciences",
    "pathway",
    "pathways",
    "track",
    "tracks",
    "kjsea",
    "cbc",
    "career",
    "careers",
    "subject combination",
    "subject combinations",
    "combinations",
    "combination",
    "seniorschool",
    "senior school",
    "senior schools",
}

_GENERIC_SCHOOL_FILTER_PHRASE_RE = re.compile(
    r"^(?:(?:a|an|any|some|the|best|good|top|nearest|closest|public|private|"
    r"national|extra|county|sub[- ]?county|regular|sne|integrated|"
    r"boys'?|girls'?|mixed|boarding|day|hybrid|stem)\s+)*schools?$",
    re.IGNORECASE,
)


def _clean_candidate_school_name(raw: str) -> Optional[str]:
    cleaned = " ".join(raw.strip(" ?!.,;:'\"“”’").split())
    if not cleaned or len(cleaned) < 2:
        return None
    low = cleaned.casefold().replace("'", "").replace("’", "")
    if low in _NON_NAMED_SCHOOL_SUBJECTS:
        return None
    if _GENERIC_SCHOOL_FILTER_PHRASE_RE.match(cleaned):
        return None
    if re.search(r"\bschools\b", cleaned, re.IGNORECASE):
        return None
    if re.match(r"^(?:my|your|our|their|his|her|this|that|these|those|which|what|any|some|a|an)\b", low):
        return None
    return cleaned


def _infer_school_location_name(user_message: str) -> Optional[str]:
    """Detect questions asking for the location of a specifically named school."""
    patterns = (
        r"^\s*where\s+is\s+(.+?)(?:\s+located|\s+situated|\s+found)?\s*[?.!]*\s*$",
        r"^\s*where\s+can\s+(?:i|we|one)\s+find\s+(.+?)\s*[?.!]*\s*$",
        r"\b(?:location|address|physical\s+address|county|sub[- ]?county|"
        r"constituency|ward|town)\s+(?:of|for)\s+(.+?)\s*[?.!]*\s*$",
        r"^\s*which\s+(?:county|sub[- ]?county|constituency|ward|town)\s+is\s+(.+?)\s+(?:in|located(?:\s+in)?)\s*[?.!]*\s*$",
        r"^\s*what\s+(?:county|sub[- ]?county|constituency|ward|town)\s+is\s+(.+?)\s+(?:in|located(?:\s+in)?)\s*[?.!]*\s*$",
    )
    for pattern in patterns:
        match = re.search(pattern, user_message, re.IGNORECASE)
        if not match:
            continue
        candidate = _clean_candidate_school_name(match.group(1))
        if candidate:
            return candidate
    return None


def _infer_school_overview_name(user_message: str) -> Optional[str]:
    """Detect requests asking for information/details about a specifically named school."""
    patterns = (
        r"^\s*(?:tell\s+me\s+(?:more\s+)?about|what\s+can\s+you\s+tell\s+me\s+about|"
        r"what\s+do\s+you\s+know\s+about|give\s+me\s+(?:info|information|details)\s+(?:about|on|for)|"
        r"info(?:rmation)?\s+(?:about|on|for)|details\s+(?:about|on|for|of)|"
        r"profile\s+(?:of|for)|describe)\s+(.+?)\s*[?.!]*\s*$",
    )
    for pattern in patterns:
        match = re.search(pattern, user_message, re.IGNORECASE)
        if not match:
            continue
        candidate = _clean_candidate_school_name(match.group(1))
        if candidate:
            return candidate
    return None


def _is_school_comparison_request(user_message: str) -> bool:
    return bool(
        re.search(
            r"\b(?:compare|comparison\s+of|comparison\s+between|versus|vs\.?|difference\s+between)\b",
            user_message,
            re.IGNORECASE,
        )
    )


def _infer_school_comparison_names(user_message: str) -> Optional[list[str]]:
    match = re.search(
        r"\bcompare\s+(.+?)\s+(?:and|with|to|vs\.?|versus)\s+(.+?)\s*[?.!]*\s*$",
        user_message,
        re.IGNORECASE,
    )
    if not match:
        match = re.search(
            r"\bdifference\s+between\s+(.+?)\s+and\s+(.+?)\s*[?.!]*\s*$",
            user_message,
            re.IGNORECASE,
        )
    if not match:
        match = re.search(
            r"^\s*(.+?)\s+(?:vs\.?|versus)\s+(.+?)\s*[?.!]*\s*$",
            user_message,
            re.IGNORECASE,
        )
    if not match:
        return None
    left = _clean_candidate_school_name(match.group(1))
    right = _clean_candidate_school_name(match.group(2))
    if not left or not right:
        return None
    return [left, right]


_LOCATION_FIELD_LABELS = (
    ("county", "County"),
    ("sub_county", "Sub-county"),
    ("region", "Region"),
    ("constituency", "Constituency"),
    ("ward", "Ward"),
    ("town", "Town"),
    ("physical_address", "Physical address"),
    ("address", "Address"),
)


def _format_ambiguous_school_result(
    result: dict[str, Any],
    requested_name: str,
) -> Optional[str]:
    candidates = result.get("candidates")
    if not isinstance(candidates, list) or not candidates:
        return None

    lines = [
        f"I found multiple schools matching {requested_name}. Which one did you mean?",
    ]
    for candidate in candidates[:10]:
        if not isinstance(candidate, dict):
            continue
        name = candidate.get("name")
        if not isinstance(name, str) or not name.strip():
            continue
        meta: list[str] = []
        county = candidate.get("county")
        if isinstance(county, str) and county.strip():
            meta.append(f"{county.strip().title()} County")
        for key in ("gender", "accommodation", "cluster"):
            value = candidate.get(key)
            if isinstance(value, str) and value.strip():
                meta.append(value.strip().title())
        suffix = f" ({', '.join(meta)})" if meta else ""
        lines.append(f"- **{name.strip()}**{suffix}")
    return "\n".join(lines)


def _format_school_not_found_result(requested_name: str) -> str:
    return (
        f"I couldn't find a school matching **{requested_name}** in the school database. "
        "Please check the spelling or include another part of the school's name."
    )


def _format_school_location_result(
    result: dict[str, Any],
    requested_name: str,
) -> Optional[str]:
    if result.get("ambiguous"):
        return _format_ambiguous_school_result(result, requested_name)

    school = result.get("school")
    if not isinstance(school, dict):
        return None

    name = school.get("name")
    if not isinstance(name, str) or not name.strip():
        return None

    present_locations: list[tuple[str, str]] = []
    for key, label in _LOCATION_FIELD_LABELS:
        value = school.get(key)
        if isinstance(value, str) and value.strip():
            display = value.strip()
            if key in {"county", "sub_county", "region", "constituency", "ward", "town"}:
                display = display.title()
            present_locations.append((label, display))

    if not present_locations:
        return (
            f"I found **{name.strip()}** in the school database, "
            "but no location fields are currently recorded for it."
        )

    county_value = next(
        (value for label, value in present_locations if label == "County"),
        None,
    )
    if county_value:
        lines = [f"**{name.strip()}** is located in **{county_value} County**."]
    else:
        lines = [f"Here is the recorded location information for **{name.strip()}**:"]

    extra_locations = [
        f"- {label}: {value}"
        for label, value in present_locations
        if label != "County"
    ]
    if extra_locations:
        lines.extend(extra_locations)

    missing_labels = []
    present_keys = {
        key
        for key, _ in _LOCATION_FIELD_LABELS
        if isinstance(school.get(key), str) and school.get(key).strip()
    }
    for key, label in (
        ("sub_county", "sub-county"),
        ("region", "region"),
        ("constituency", "constituency"),
        ("ward", "ward"),
        ("town", "town"),
        ("physical_address", "physical address"),
    ):
        if key not in present_keys and not (key == "physical_address" and "address" in present_keys):
            missing_labels.append(label)

    if missing_labels:
        lines.append(
            "Other location details ("
            + ", ".join(missing_labels)
            + ") are not available in the current school database."
        )

    return "\n".join(lines)


def _format_school_overview_result(
    result: dict[str, Any],
    requested_name: str,
) -> Optional[str]:
    if result.get("ambiguous"):
        return _format_ambiguous_school_result(result, requested_name)

    school = result.get("school")
    if not isinstance(school, dict):
        return None

    name = school.get("name")
    if not isinstance(name, str) or not name.strip():
        return None

    lines = [f"**{name.strip()}**"]

    details: list[str] = []
    for key, label in _LOCATION_FIELD_LABELS:
        value = school.get(key)
        if isinstance(value, str) and value.strip():
            display = value.strip()
            if key in {"county", "sub_county", "region", "constituency", "ward", "town"}:
                display = display.title()
            if key == "county" and not display.lower().endswith(" county"):
                display += " County"
            details.append(f"- **{label}:** {display}")

    for key, label in (
        ("gender", "Gender"),
        ("accommodation", "Accommodation"),
        ("cluster", "Cluster"),
        ("category", "Category"),
        ("institution_type", "Institution type"),
        ("disability_type", "Disability type"),
    ):
        value = school.get(key)
        if isinstance(value, str) and value.strip():
            display = value.strip().upper() if key == "cluster" else value.strip().title()
            details.append(f"- **{label}:** {display}")

    total_combos = school.get("total_combinations")
    if isinstance(total_combos, int) and total_combos >= 0:
        details.append(f"- **Subject combinations recorded:** {total_combos}")

    lines.extend(details)

    stats = school.get("stats")
    if isinstance(stats, dict):
        pathway_parts = []
        if isinstance(stats.get("stem"), int) and stats["stem"] > 0:
            pathway_parts.append(f"STEM: {stats['stem']}")
        if isinstance(stats.get("social"), int) and stats["social"] > 0:
            pathway_parts.append(f"Social Sciences: {stats['social']}")
        if isinstance(stats.get("arts"), int) and stats["arts"] > 0:
            pathway_parts.append(f"Arts & Sports Science: {stats['arts']}")
        if pathway_parts:
            lines.append("- **Pathway breakdown:** " + " · ".join(pathway_parts))

    if isinstance(total_combos, int) and total_combos > 0:
        lines.append(
            "Ask if you'd like to see its subject combinations or compare it with another school."
        )

    return "\n".join(lines)


def _format_compare_schools_result(result: dict[str, Any]) -> Optional[str]:
    schools = result.get("schools")
    if not isinstance(schools, list) or len(schools) < 2:
        return None

    lines = ["Here is the comparison from the school database:"]
    for school in schools:
        if not isinstance(school, dict):
            continue
        name = school.get("name")
        if not isinstance(name, str) or not name.strip():
            continue
        parts: list[str] = []
        county = school.get("county")
        if isinstance(county, str) and county.strip():
            parts.append(f"{county.strip().title()} County")
        for key in ("gender", "accommodation", "cluster", "category"):
            value = school.get(key)
            if isinstance(value, str) and value.strip():
                parts.append(value.strip().upper() if key == "cluster" else value.strip().title())
        total = school.get("total_combinations")
        if isinstance(total, int) and total >= 0:
            parts.append(f"{total} combinations")
        lines.append(f"- **{name.strip()}** — " + " · ".join(parts))

    shared_count = result.get("shared_combination_count")
    if isinstance(shared_count, int) and shared_count >= 0:
        lines.append(f"Shared subject combinations: {shared_count}.")
    return "\n".join(lines)


def _infer_school_search_args(
    user_message: str,
    history: list[dict[str, Any]],
) -> Optional[dict[str, Any]]:
    """Recover previous search filters and apply follow-up refinements."""
    if (
        _infer_school_location_name(user_message)
        or _infer_school_overview_name(user_message)
        or _infer_school_details_name(user_message)
        or _is_school_comparison_request(user_message)
    ):
        return None

    previous_users = [
        str(message.get("content") or "")
        for message in history
        if message.get("role") == "user"
    ]

    previous_assistant = [
        str(message.get("content") or "")
        for message in history
        if message.get("role") == "assistant"
    ]

    current_filters = _extract_search_filters(user_message)

    continuation = bool(
        re.search(
            r"\b(more|next|continue|another)\b",
            user_message,
            re.IGNORECASE,
        )
        and any(
            re.search(
                r"results?\s+\d+\s*[–—-]\s*\d+\s+of\s+\d+",
                text,
                re.IGNORECASE,
            )
            for text in previous_assistant
        )
    )

    explicit_search = bool(
        re.search(
            r"\b(find|search|list|show|which|recommend)\b",
            user_message,
            re.IGNORECASE,
        )
        and re.search(r"\bschools?\b", user_message, re.IGNORECASE)
    )

    filter_followup = bool(
        current_filters.get("gender")
        or current_filters.get("accommodation")
        or current_filters.get("category")
        or current_filters.get("cluster")
    )

    if not explicit_search and not continuation and not filter_followup:
        return None

    args: dict[str, Any] = {}

    # A new explicit search starts with its own criteria.
    if explicit_search:
        args.update(current_filters)

    else:
        # A refinement or continuation inherits the latest search context.
        for text in reversed(previous_users):
            inherited = _extract_search_filters(text)
            for key, value in inherited.items():
                args.setdefault(key, value)

        # The latest user message overrides inherited filters.
        args.update(current_filters)

    if explicit_search:
        named_school = re.search(
            r"\bschools?\s+(?:named|called)\s+['\"]?(.+?)['\"]?"
            r"(?=\s+(?:in|that|offering|with|offer)\b|[?.!,]|$)",
            user_message,
            re.IGNORECASE,
        )
        if named_school:
            args["school_name"] = named_school.group(1).strip(" '“”\"")

    if continuation:
        for text in reversed(previous_assistant):
            displayed = re.search(
                r"results?\s+\d+\s*[–—-]\s*(\d+)\s+of\s+\d+",
                text,
                re.IGNORECASE,
            )
            if displayed:
                args["offset"] = int(displayed.group(1))
                break

    if not args:
        return None

    args.setdefault("limit", 5)
    args.setdefault("offset", 0)

    return args


def _infer_school_details_name(user_message: str) -> Optional[str]:
    if not re.search(
        r"\b(combination|combinations|subject|subjects)\b",
        user_message,
        re.IGNORECASE,
    ):
        return None

    patterns = (
        r"\bdoes\s+(.+?)\s+(?:offer|have|provide|list|show)\b",
        r"\b(?:combinations?|subjects?)\s+(?:at|for|offered\s+by)\s+(.+?)(?:[?.!,]|$)",
        r"\b(?:at|for)\s+(.+?)(?=\s+(?:offer|offers|have|has|combinations?|subjects?)\b|[?.!,]|$)",
    )

    for pattern in patterns:
        match = re.search(pattern, user_message, re.IGNORECASE)
        if match:
            name = re.sub(
                r"\s+in\s+.+$",
                "",
                match.group(1),
                flags=re.IGNORECASE,
            ).strip(" '“”\"")

            if name:
                return name

    return None


def _search_result_matches_inferred_filters(
    result: dict[str, Any],
    inferred_args: dict[str, Any],
) -> bool:
    filters = result.get("filters_applied")
    if not isinstance(filters, dict):
        return False

    comparable_keys = (
        "county",
        "pathway",
        "track",
        "school_name",
        "gender",
        "accommodation",
        "cluster",
        "category",
        "combination_code",
    )

    for key in comparable_keys:
        expected = inferred_args.get(key)
        if expected is None:
            continue

        actual = filters.get(key)

        if isinstance(expected, list):
            if not isinstance(actual, list):
                return False
            if [str(x).casefold() for x in expected] != [
                str(x).casefold() for x in actual
            ]:
                return False
        elif (
            not isinstance(actual, str)
            or " ".join(actual.split()).casefold()
            != " ".join(str(expected).split()).casefold()
        ):
            return False

    if "offset" in inferred_args:
        if result.get("offset") != inferred_args["offset"]:
            return False

    return True


class SchoolFinderAgent:
    """Grounded Kenya School Finder agent using Cloudflare Workers AI."""

    def __init__(
        self,
        cloudflare_client: CloudflareClient,
        school_client: SchoolAPIClient,
        memory: ConversationStore,
        max_tool_iterations: int = 6,
    ):
        self.cloudflare_client = cloudflare_client
        self.school_client = school_client
        self.memory = memory
        self.max_tool_iterations = max(1, max_tool_iterations)

    async def run(
        self,
        user_message: str,
        session_id: Optional[str] = None,
    ) -> dict[str, Any]:

        history = (
            self.memory.get_messages(session_id)
            if session_id
            else []
        )

        messages: list[dict[str, Any]] = [
            {"role": "system", "content": SYSTEM_PROMPT},
            *history,
            {"role": "user", "content": user_message},
        ]

        tools_used: list[dict[str, Any]] = []

        last_search_result: Optional[dict[str, Any]] = None
        last_school_details_result: Optional[dict[str, Any]] = None
        last_subject_combinations_result: Optional[dict[str, Any]] = None
        last_compare_result: Optional[dict[str, Any]] = None

        subject_combinations_attempted = False
        search_attempt_failed = False
        details_attempt_failed = False
        compare_attempt_failed = False

        last_tool_name: Optional[str] = None
        final_text = ""

        # Cloudflare conversation and tool execution loop.
        for iteration in range(self.max_tool_iterations):
            response = await self.cloudflare_client.chat(
                messages=messages,
                tools=TOOL_SCHEMAS,
            )

            choices = response.get("choices", [])
            if not choices:
                raise RuntimeError("Cloudflare returned no response choices.")

            assistant_msg = choices[0].get("message") or {}
            tool_calls = _extract_tool_calls(
                assistant_msg,
                iteration=iteration,
            )

            if not tool_calls:
                raw_content = str(assistant_msg.get("content") or "")
                final_text = _strip_tool_call_tags(raw_content)
                break

            messages.append(
                _build_assistant_tool_message(assistant_msg, tool_calls)
            )

            for call in tool_calls:
                tool_name = call["name"]
                tool_args = call["arguments"]

                result = await execute_tool(
                    tool_name,
                    tool_args,
                    self.school_client,
                )

                if not isinstance(result, dict):
                    result = {
                        "ok": False,
                        "error": "The tool returned an invalid response.",
                    }

                last_tool_name = tool_name

                if tool_name == "search_schools":
                    if result.get("ok") is True:
                        last_search_result = result
                    else:
                        search_attempt_failed = True

                elif tool_name == "get_subject_combinations":
                    subject_combinations_attempted = True
                    if result.get("ok") is True:
                        last_subject_combinations_result = result

                elif tool_name == "get_school_details":
                    if result.get("ok") is True:
                        last_school_details_result = result
                    else:
                        details_attempt_failed = True

                elif tool_name == "compare_schools":
                    if result.get("ok") is True:
                        last_compare_result = result
                    else:
                        compare_attempt_failed = True

                tools_used.append({
                    "name": tool_name,
                    "arguments": tool_args,
                    "ok": bool(result.get("ok", False)),
                    "error": (
                        result.get("error")
                        if not result.get("ok", False)
                        else None
                    ),
                })

                messages.append(
                    _build_tool_result_message(call, result)
                )

        # If the iteration limit is reached, request a final answer
        # without allowing further tool calls.
        if not final_text and tools_used:
            messages.append({
                "role": "user",
                "content": (
                    "Please answer the user clearly using only the tool "
                    "results already retrieved. Do not call more tools "
                    "or invent missing information."
                ),
            })

            final_response = await self.cloudflare_client.chat(
                messages=messages,
                tools=None,
            )

            final_choices = final_response.get("choices", [])
            if final_choices:
                final_msg = final_choices[0].get("message") or {}
                final_text = _strip_tool_call_tags(
                    str(final_msg.get("content") or "")
                )

        if not final_text:
            final_text = (
                "I couldn't generate a complete answer from the available "
                "data. Please rephrase your question or specify a county, "
                "school name or subject combination."
            )

        # Verify named-school lookups (location, overview, combinations) and comparisons.
        location_name = _infer_school_location_name(user_message)
        overview_name = None if location_name else _infer_school_overview_name(user_message)
        details_name = (
            None
            if (location_name or overview_name)
            else _infer_school_details_name(user_message)
        )
        is_comparison = _is_school_comparison_request(user_message)
        compare_names = _infer_school_comparison_names(user_message) if is_comparison else None

        named_school_intent: Optional[str] = None
        target_school_name: Optional[str] = None
        if location_name:
            named_school_intent = "location"
            target_school_name = location_name
        elif overview_name:
            named_school_intent = "overview"
            target_school_name = overview_name
        elif details_name:
            named_school_intent = "combinations"
            target_school_name = details_name

        if target_school_name:
            existing_detail_school = (
                last_school_details_result.get("school")
                if isinstance(last_school_details_result, dict)
                else None
            )

            existing_name = (
                existing_detail_school.get("name")
                if isinstance(existing_detail_school, dict)
                else None
            )

            details_are_for_requested_school = (
                isinstance(existing_name, str)
                and (
                    existing_name.strip().casefold()
                    == target_school_name.casefold()
                    or target_school_name.casefold().startswith(
                        existing_name.strip().casefold()
                    )
                )
            )

            already_ambiguous = bool(
                isinstance(last_school_details_result, dict)
                and last_school_details_result.get("ambiguous")
            )

            details_attempted = any(
                item.get("name") == "get_school_details"
                for item in tools_used
            )

            if (
                not details_are_for_requested_school
                and not already_ambiguous
                and not details_attempted
            ):
                requested_school_id = None

                if last_search_result:
                    for school in last_search_result.get("schools", []):
                        if (
                            isinstance(school, dict)
                            and isinstance(school.get("name"), str)
                            and school["name"].strip().casefold()
                            == target_school_name.casefold()
                        ):
                            requested_school_id = school.get("school_id")
                            break

                detail_args = (
                    {
                        "school_id": requested_school_id,
                        "combinations_limit": 40,
                    }
                    if requested_school_id
                    else {
                        "school_name": target_school_name,
                        "combinations_limit": 40,
                    }
                )

                detail_result = await execute_tool(
                    "get_school_details",
                    detail_args,
                    self.school_client,
                )

                last_tool_name = "get_school_details"

                if detail_result.get("ok") is True:
                    last_school_details_result = detail_result
                else:
                    details_attempt_failed = True

                tools_used.append({
                    "name": "get_school_details",
                    "arguments": detail_args,
                    "ok": bool(detail_result.get("ok", False)),
                    "error": (
                        detail_result.get("error")
                        if not detail_result.get("ok", False)
                        else None
                    ),
                })

        # Ensure comparison requests invoke compare_schools if the model missed it.
        compare_attempted_by_model = any(
            item.get("name") == "compare_schools"
            for item in tools_used
        )
        compare_ran_fallback = False
        if compare_names and not compare_attempted_by_model:
            compare_args = {"schools": compare_names}
            compare_result = await execute_tool(
                "compare_schools",
                compare_args,
                self.school_client,
            )
            compare_ran_fallback = True
            last_tool_name = "compare_schools"
            if compare_result.get("ok") is True:
                last_compare_result = compare_result
            else:
                compare_attempt_failed = True
            tools_used.append({
                "name": "compare_schools",
                "arguments": compare_args,
                "ok": bool(compare_result.get("ok", False)),
                "error": (
                    compare_result.get("error")
                    if not compare_result.get("ok", False)
                    else None
                ),
            })

        # Recover searches and filter-only follow-ups the model may miss.
        inferred_search_args = (
            None
            if (target_school_name or is_comparison)
            else _infer_school_search_args(user_message, history)
        )

        search_needs_correction = bool(
            inferred_search_args
            and last_search_result is not None
            and not _search_result_matches_inferred_filters(
                last_search_result,
                inferred_search_args,
            )
        )

        if (
            inferred_search_args
            and (
                last_search_result is None
                or search_needs_correction
            )
            and not search_attempt_failed
        ):
            result = await execute_tool(
                "search_schools",
                inferred_search_args,
                self.school_client,
            )

            last_tool_name = "search_schools"

            if result.get("ok") is True:
                last_search_result = result
            else:
                search_attempt_failed = True

            tools_used.append({
                "name": "search_schools",
                "arguments": inferred_search_args,
                "ok": bool(result.get("ok", False)),
                "error": (
                    result.get("error")
                    if not result.get("ok", False)
                    else None
                ),
            })

        # Deterministic, database-grounded answer formatting.
        if named_school_intent in {"location", "overview"} and target_school_name:
            if last_school_details_result is not None:
                formatter = (
                    _format_school_location_result
                    if named_school_intent == "location"
                    else _format_school_overview_result
                )
                formatted_named = formatter(
                    last_school_details_result,
                    target_school_name,
                )
                if formatted_named is not None:
                    final_text = formatted_named
            elif details_attempt_failed:
                detail_errors = [
                    str(item.get("error") or "")
                    for item in tools_used
                    if item.get("name") == "get_school_details" and not item.get("ok")
                ]
                if any("no school found" in err.casefold() for err in detail_errors):
                    final_text = _format_school_not_found_result(target_school_name)
                else:
                    final_text = (
                        f"I couldn't look up **{target_school_name}** in the school database right now. "
                        "Please try again shortly."
                    )

        elif details_name and last_school_details_result is not None:
            formatted_details = _format_school_details_result(
                last_school_details_result
            )

            if formatted_details is not None:
                final_text = formatted_details
            elif last_school_details_result.get("ambiguous"):
                ambiguous_text = _format_ambiguous_school_result(
                    last_school_details_result,
                    details_name,
                )
                if ambiguous_text:
                    final_text = ambiguous_text
            else:
                final_text = (
                    f"I couldn't verify subject combinations for "
                    f"{details_name} from the school database."
                )

        elif details_name and details_attempt_failed:
            final_text = (
                f"I couldn't verify subject combinations for "
                f"{details_name} from the school database."
            )

        elif is_comparison and (last_compare_result is not None or compare_attempt_failed):
            # Preserve the model's comparison prose when compare_schools was called by the model;
            # format deterministically if we had to run the fallback, and never let search overwrite it.
            if last_compare_result is None and compare_attempt_failed:
                compare_errors = [
                    str(item.get("error") or "")
                    for item in tools_used
                    if item.get("name") == "compare_schools" and not item.get("ok")
                ]
                final_text = compare_errors[-1] or (
                    "I couldn't compare those schools from the database right now."
                )
            elif compare_ran_fallback and last_compare_result is not None:
                formatted_compare = _format_compare_schools_result(last_compare_result)
                if formatted_compare:
                    final_text = formatted_compare

        elif (
            last_tool_name == "get_school_details"
            and last_school_details_result is not None
        ):
            formatted_details = _format_school_details_result(
                last_school_details_result
            )
            if formatted_details is not None:
                final_text = formatted_details

        elif last_subject_combinations_result is not None:
            final_text = _format_subject_combinations_result(
                last_subject_combinations_result
            )

        elif last_search_result is not None and not is_comparison:
            is_followup = bool(
                inferred_search_args
                and not re.search(
                    r"\b(find|search|list|recommend)\b",
                    user_message,
                    re.IGNORECASE,
                )
            )
            final_text = _format_school_search_result(
                last_search_result,
                previous_search=is_followup,
            )

        elif subject_combinations_attempted:
            final_text = (
                "I couldn't verify the requested subject combinations "
                "from the school database just now."
            )

        elif search_attempt_failed and inferred_search_args:
            final_text = (
                "I couldn't check the school database just now. "
                "Please try again shortly."
            )

        kjsea_answer = _format_basic_kjsea_answer(user_message)

        if (
            kjsea_answer
            and not inferred_search_args
            and not target_school_name
            and not is_comparison
        ):
            final_text = kjsea_answer

        # Save the conversation.
        sid = self.memory.ensure_session(session_id)

        self.memory.append_message(
            sid,
            "user",
            user_message,
        )
        self.memory.append_message(
            sid,
            "assistant",
            final_text,
        )

        return {
            "session_id": sid,
            "input": user_message,
            "response": final_text,
            "model": self.cloudflare_client.model,
            "tools_used": tools_used,
        }
