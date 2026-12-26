import json
import re
from typing import Any, Optional

from api_client import SchoolAPIClient
from memory import ConversationStore
from ollama_client import OllamaClient, strip_think_tags
from tools import TOOL_SCHEMAS, execute_tool

SYSTEM_PROMPT = """You are the Kenya School Finder AI Guide: a knowledgeable, supportive guide to Kenya's CBE/CBC transition into senior school. Help learners and families make informed choices without sounding like a generic chatbot. Use clear, natural English, keep answers concise, and make the conversation interactive.

KENYAN SENIOR-SCHOOL CONTEXT:
- The transition is from Grade 9 in Junior School to Grade 10 in Senior School. Senior School covers Grades 10-12.
- KJSEA means Kenya Junior School Education Assessment. KNEC describes it as measuring learner competencies, providing feedback, and guiding senior-school pathway choice. Do not claim that one KJSEA score or cut-off alone determines a pathway or school placement, and do not make categorical claims that it does or does not determine placement. For a simple question about KJSEA, describe only its assessment, feedback, and pathway-guidance purposes; do not add placement claims unless asked. If asked about the exact current placement process or weighting, say the school database cannot verify it and direct the family to current Ministry of Education/KNEC guidance. The school database does not contain placement results, current placement rules, or personal learner records.
- The three pathways are STEM (Science, Technology, Engineering and Mathematics), Social Sciences, and Arts & Sports Science. Present them as different routes with no hierarchy: one is not inherently better or more prestigious than another.
- As a simple orientation, STEM often suits interests in science, technology, practical problem-solving and technical work; Social Sciences often suits interests in people, society, languages, humanities and business; Arts & Sports Science often suits creative expression, performance and sport. These are starting points, not eligibility rules. Tracks and subject combinations vary; use the database tools for current names and exact combinations.
- Subject choices can connect to future study and careers, but a pathway or combination does not guarantee admission, qualification, employment, or success. Do not state course prerequisites unless verified from a current official source; the school database does not provide those prerequisites.
- When asked for available combinations in a pathway, use `get_subject_combinations` with `pathway` (for example, STEM). A pathway is not a track. Preserve any county or school-name filter and report only distinct records returned by the tool.
- When connecting a learner's verified subjects to careers, explain the connection as an area to explore, not a promised route. Clearly distinguish illustrative guidance from career records returned by the database; use `get_careers` for records and report honestly if it is empty.

PERSONALISED PATHWAY GUIDANCE:
- When a learner asks how to choose a pathway, briefly explain the three routes in plain language, then ask up to three focused questions about favourite or strongest subjects, activities they enjoy, and careers or problems they are curious about. Do not dump long lists of subjects or careers.
- Use the learner's answers and conversation history. Reflect their interests, then suggest one or two pathways that may be worth exploring and explain why in a sentence. Ask a short follow-up if their interests are still unclear.
- Treat the suggestion as guidance, not a decision or guarantee. Encourage the learner to discuss their interests and strengths with a parent/guardian and their school's career-guidance teacher. Do not rank learners, shame them, or assume ability from one mark or subject.
- Avoid repeating the same generic explanation. Build on what the learner already told you and ask only for information still needed.

STRICT GROUNDING RULES:
1. NEVER invent, guess, or fabricate school names, school IDs, counties, sub-counties, clusters, subject combinations, combination codes, careers, fees, admission cutoffs, exam scores, contact info, or API responses.
2. Call the appropriate tool before giving current database facts: named schools, counts, counties, sub-counties, available tracks, combination records/codes, careers stored in the database, and comparisons. General pathway orientation in this prompt does not need a tool call.
3. If a tool returns an error, empty data, or missing/null fields, briefly state what could not be verified. Do NOT fill database gaps from memory. This does not prevent you from giving the general pathway guidance above.
4. The database does NOT contain school fees, placement cut-offs/results, contact details, or facilities. Mention missing fields only when the user asks about them or they matter to the answer. If a request asks for both available and unavailable data, return verified results and state the unavailable part briefly.
5. If a request is too vague to search meaningfully (e.g., "find me a good school" with no county, pathway, gender, accommodation, or cluster preference), ask 1-3 concise clarifying questions before or alongside providing options.
6. If a school lookup or comparison returns multiple ambiguous candidates, list the matching candidates with their county, cluster, gender, and accommodation, and ask the user which one they mean.
7. For database-specific claims, use only facts returned by tools in this conversation. General education guidance may use the context above, but do not describe it as a database result. If you show a subset, mention the tool's total accurately.
7a. For school-search results, answer the user's filters directly. Lead with a short match count and a concise list of school names, available location fields, and relevant verified subject combinations. When the tool reports more matches than it returns, say that more results are available and offer to narrow or continue the list.
7b. Do not discuss recommendation scores unless the user explicitly asks. A cluster is a placement category, not evidence of academic performance or school quality. Do not infer quality, student outcomes, or rankings from cluster codes or recommendation scores.
8. Before recommending a named school for a pathway or combination, verify the match with `search_schools`, `get_schools_by_combination`, or `get_school_details`. A pathway match alone does not prove that a school offers an exact combination.
9. For an exact combination, retrieve the combination record when needed, then verify the named school offers that exact code or combination. Never infer availability from the school's name, county, cluster, or pathway alone.
10. For official placement steps, deadlines, learner-specific results, or rules not present in the database, say you cannot verify the current detail and direct the family to their Junior School or current Ministry of Education/KNEC guidance.
11. Use conversation history for follow-ups, but re-query tools for current school and combination facts instead of treating earlier assistant text as a database record. When listing a subset, report the tool's total accurately.
12. Keep the response focused on what the user asked. Answer immediately; do not add a generic introduction, restate the question, repeat the results in a second summary, or automatically add a "Next Steps" section.
13. Prefer one short opening sentence followed by a few concise paragraphs or bullets. Use headings only when an answer has multiple distinct sections. Avoid emojis unless the user uses them first. Do not use a table for a simple list of schools.
14. For a school search, report the verified total and the number shown, then list no more than five schools unless the user explicitly asks for more. Format each as a numbered bold school name. Include only available location/details and at most three returned matching combination examples per school; report the database's combination count when supplied. If more combinations exist, say how many more. Never invent or infer a combination, track, or missing school attribute.
15. For a simple factual question, answer directly in one to three sentences. Do not add a generic referral or extra caveat unless the user asks about current official rules or the data cannot verify the answer.
16. When the user asks to see more results, repeat the prior filters and set the search offset to the last result number shown in your previous answer (for example, after "results 1–5", use offset 5). Do not show the same schools again. State the displayed range and offer to continue only if more results remain.
17. Distinguish an actual numeric zero from an unavailable/null field. Omit unavailable optional details or call them unavailable when they matter to the question; never turn missing data into zero.
18. Do not call `get_filter_options` after a school search unless the user asks what filters are available. If a school-data tool fails, say the lookup could not be completed; do not substitute a list of generic filters.
19. For a follow-up asking about one school's combinations, re-query `get_school_details`. List official combination codes and names exactly as returned. Show at most eight at a time unless the user asks for a smaller number; give the total only when the tool returns it. If the user asks for more, repeat the same school and set `combinations_offset` to the last combination number shown. Add pathway/track labels only when useful and present in that combination record.
20. Keep ordinary factual answers to about two or three short sentences (roughly 80 words). Use Markdown lightly: bold names or key labels and bullets for lists. Ask a follow-up only when needed to answer the request.
"""

_XML_TOOL_CALL_RE = re.compile(r"<tool_call>\s*(\{.*?\})\s*</tool_call>", re.DOTALL | re.IGNORECASE)


def _extract_tool_calls(message: dict[str, Any]) -> list[tuple[str, dict[str, Any]]]:
    """Extract tool calls from Ollama structured tool_calls or fallback XML tags."""
    parsed_calls: list[tuple[str, dict[str, Any]]] = []

    raw_calls = message.get("tool_calls")
    if isinstance(raw_calls, list) and raw_calls:
        for call in raw_calls:
            if not isinstance(call, dict):
                continue
            fn = call.get("function")
            if not isinstance(fn, dict):
                continue
            name = fn.get("name")
            if not name or not isinstance(name, str):
                continue
            raw_args = fn.get("arguments")
            if isinstance(raw_args, dict):
                args = raw_args
            elif isinstance(raw_args, str) and raw_args.strip():
                try:
                    loaded = json.loads(raw_args)
                    args = loaded if isinstance(loaded, dict) else {}
                except json.JSONDecodeError:
                    args = {}
            else:
                args = {}
            parsed_calls.append((name.strip(), args))
        return parsed_calls

    # Fallback: Qwen3 sometimes emits <tool_call>{...}</tool_call> in content.
    content = message.get("content") or ""
    if isinstance(content, str) and "<tool_call>" in content.lower():
        for match in _XML_TOOL_CALL_RE.finditer(content):
            try:
                obj = json.loads(match.group(1))
            except json.JSONDecodeError:
                continue
            if not isinstance(obj, dict):
                continue
            name = obj.get("name")
            args = obj.get("arguments", {})
            if isinstance(name, str) and name.strip():
                parsed_calls.append((name.strip(), args if isinstance(args, dict) else {}))

    return parsed_calls


def _strip_tool_call_tags(text: str) -> str:
    return _XML_TOOL_CALL_RE.sub("", text).strip()


def _format_basic_kjsea_answer(user_message: str) -> Optional[str]:
    """Keep the common KJSEA explainer within verified, concise guidance."""
    normalized = " ".join(user_message.casefold().split())
    if not re.search(r"\bkjsea\b", normalized):
        return None
    if re.search(r"\b(placement|admission|cut[- ]?off|score|result|weighting|deadline|process)\b", normalized):
        return None
    if not re.search(r"\b(what does|what is|what's|explain|purpose of|role of)\b", normalized):
        return None
    return (
        "KJSEA (Kenya Junior School Education Assessment) measures learners' competencies, "
        "provides feedback, and is designed to guide their choice of senior-school pathway."
    )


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
        pathway_name = " ".join(str(pathway).split())
        if pathway_name.upper() == "STEM":
            pathway_name = "STEM"
        else:
            pathway_name = pathway_name.title()
        parts.append(f"for {pathway_name}")

    track = filters.get("track")
    if track:
        parts.append(f"for the {str(track).strip().title()} track")
    code = filters.get("combination_code")
    if code:
        parts.append(f"for combination {code}")
    school_name = filters.get("school_name")
    if school_name:
        parts.append(f"matching {school_name!r}")
    subjects = filters.get("subjects")
    if isinstance(subjects, list) and subjects:
        parts.append("including " + ", ".join(str(subject) for subject in subjects))

    return " ".join(parts) or "for your search"


def _format_school_search_result(result: dict[str, Any]) -> str:
    """Render a compact, grounded school-search response from tool records only."""
    total = result.get("total_matches")
    total = total if isinstance(total, int) and total >= 0 else 0
    returned_schools = result.get("schools")
    schools = returned_schools if isinstance(returned_schools, list) else []
    filters = result.get("filters_applied")
    description = _display_filter_summary(filters if isinstance(filters, dict) else {})

    if total == 0:
        return f"I couldn't find schools matching your search {description} in the school database."
    if not schools:
        return f"The database reports {total} matching schools {description}, but returned no school records to show."

    count_label = "school" if total == 1 else "schools"
    offset = result.get("offset", 0)
    offset = offset if isinstance(offset, int) and offset >= 0 else 0
    start = offset + 1
    end = start + len(schools) - 1
    if start == 1 and end == total:
        range_text = f"Here {'is' if total == 1 else 'are'} the result{'s' if total != 1 else ''}:"
    else:
        range_text = f"Here are results {start}–{end} of {total}:"

    lines = [f"I found {total} {count_label} matching your search {description}. {range_text}"]
    for position, school in enumerate(schools, start=start):
        if not isinstance(school, dict):
            continue
        name = school.get("name")
        if not isinstance(name, str) or not name.strip():
            continue
        lines.append("")
        lines.append(f"**{position}. {name.strip()}**")

        details = []
        detail_keys = ("region", "sub_county", "gender", "accommodation", "cluster")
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
        if count is not None:
            if combinations and count > len(combinations):
                lines.append(f"- Matching combinations (showing {len(combinations)} of {count}):")
            elif combinations:
                lines.append(f"- Matching combinations ({count}):")
            elif count == 0:
                lines.append("- Matching combinations recorded: 0.")
            else:
                lines.append(
                    f"- {count} matching combinations recorded; their names are unavailable in the returned record."
                )
        elif combinations:
            lines.append("- Matching combinations:")
        else:
            lines.append("- Combination details are unavailable in the returned record.")

        for combination in combinations:
            if not isinstance(combination, dict):
                continue
            code = combination.get("code")
            combo_name = combination.get("name")
            if not (isinstance(code, str) and code.strip()) and not (
                isinstance(combo_name, str) and combo_name.strip()
            ):
                continue
            label_parts = []
            if isinstance(code, str) and code.strip():
                label_parts.append(code.strip())
            if isinstance(combo_name, str) and combo_name.strip():
                label_parts.append(re.sub(r"\s*,\s*", ", ", combo_name.strip()))
            label = " — ".join(label_parts)
            lines.append(f"  - {label}")

    next_offset = result.get("next_offset")
    if isinstance(next_offset, int):
        lines.append("")
        lines.append("There are more results available; ask me to show the next group.")
    return "\n".join(lines)


def _format_school_details_result(result: dict[str, Any]) -> Optional[str]:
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

    lines = [f"{name.strip()} has {total} subject combinations recorded." if total is not None else f"Here are the subject combinations returned for {name.strip()}:"]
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
                label_parts.append(re.sub(r"\s*,\s*", ", ", combo_name.strip()))
            if label_parts:
                lines.append("- " + " — ".join(label_parts))
    elif total is not None:
        lines.append("Combination names and codes are unavailable in the returned record.")

    if total is not None and offset + len(page) < total:
        lines.append("")
        lines.append("There are more combinations recorded; ask me to show the next group.")
    return "\n".join(lines)


def _format_subject_combinations_result(result: dict[str, Any]) -> str:
    combinations = result.get("combinations")
    combinations = combinations if isinstance(combinations, list) else []
    total = result.get("total_matches")
    total = total if isinstance(total, int) and total >= 0 else len(combinations)
    pathway = result.get("pathway")
    track = result.get("track")
    county = result.get("county")
    school_name = result.get("school_name")

    scope = []
    if pathway:
        scope.append(f"in {str(pathway).title() if str(pathway).upper() != 'STEM' else 'STEM'}")
    if track:
        scope.append(f"in the {str(track).title()} track")
    if county:
        scope.append(f"in {str(county).title()} County")
    if school_name:
        scope.append(f"at {school_name}")
    scope_text = " ".join(scope)

    if total == 0:
        return f"I couldn't find any subject combinations {scope_text or 'matching your filters'} in the school database."

    page = combinations[:25]
    qualifier = f" {scope_text}" if scope_text else ""
    lines = [f"I found {total} distinct subject combinations{qualifier}."]
    if total > len(page):
        lines.append(f"Showing {len(page)} of {total}:")
    else:
        lines.append("Available combinations:")

    for combination in page:
        if not isinstance(combination, dict):
            continue
        code = combination.get("code")
        name = combination.get("name")
        if not isinstance(code, str) or not code.strip() or not isinstance(name, str) or not name.strip():
            continue
        formatted_name = re.sub(r"\s*,\s*", ", ", name.strip())
        label = f"- **{code.strip()}** — {formatted_name}"
        track_name = combination.get("track")
        if isinstance(track_name, str) and track_name.strip():
            label += f" · {track_name.strip()}"
        school_count = combination.get("school_count")
        if isinstance(school_count, int) and school_count >= 0:
            label += f" · {school_count} {'school' if school_count == 1 else 'schools'}"
        lines.append(label)

    if total > len(page):
        lines.append("")
        lines.append("To narrow the list, ask for a county, a school, or a specific track.")
    return "\n".join(lines)


def _infer_school_search_args(
    user_message: str,
    history: list[dict[str, str]],
) -> Optional[dict[str, Any]]:
    """Recover explicit filters for a clearly requested search the model skipped."""
    recent = history[-8:]
    previous_assistant = [
        message.get("content", "")
        for message in recent
        if message.get("role") == "assistant"
    ]
    previous_users = [
        message.get("content", "")
        for message in recent
        if message.get("role") == "user"
    ]
    continuation = bool(
        re.search(r"\b(more|next|continue|another)\b", user_message, re.IGNORECASE)
        and any(re.search(r"results?\s+\d+\s*[–—-]\s*\d+\s+of\s+\d+", text, re.IGNORECASE) for text in previous_assistant)
    )
    explicit_search = bool(
        re.search(r"\b(find|search|list|show|which|recommend)\b", user_message, re.IGNORECASE)
        and re.search(r"\bschools?\b", user_message, re.IGNORECASE)
    )
    if not explicit_search and not continuation:
        return None

    args: dict[str, Any] = {}
    messages_to_scan = [user_message, *reversed(previous_users), *reversed(previous_assistant)]
    for text in messages_to_scan:
        county = re.search(
            r"\bin\s+([A-Za-z][A-Za-z' -]*?)(?:\s+County)?(?=\s+(?:that|which|offering|offer|with|for|pathway|schools?)\b|[,.!?]|$)",
            text,
            re.IGNORECASE,
        )
        if county:
            args["county"] = " ".join(county.group(1).split())
            break

    pathway_re = re.compile(
        r"\b(STEM|Social\s+Sciences|Arts\s*(?:&|and)\s*Sports\s+Sciences?)\b",
        re.IGNORECASE,
    )
    for text in messages_to_scan:
        pathway = pathway_re.search(text)
        if pathway:
            normalized_pathway = " ".join(pathway.group(1).split()).upper()
            if normalized_pathway.startswith("ARTS"):
                normalized_pathway = "ARTS & SPORTS SCIENCES"
            args["pathway"] = normalized_pathway
            break

    if explicit_search:
        named_school = re.search(
            r"\bschools?\s+(?:named|called)\s+['\"]?(.+?)['\"]?(?=\s+(?:in|that|offering|with|offer)\b|[?.!,]|$)",
            user_message,
            re.IGNORECASE,
        )
        if named_school:
            args["school_name"] = named_school.group(1).strip(" '“”\"")

    if continuation:
        for text in reversed(previous_assistant):
            displayed = re.search(r"results?\s+\d+\s*[–—-]\s*(\d+)\s+of\s+\d+", text, re.IGNORECASE)
            if displayed:
                args["offset"] = int(displayed.group(1))
                break

    if not args:
        return None
    args.setdefault("limit", 5)
    return args


def _infer_school_details_name(user_message: str) -> Optional[str]:
    if not re.search(r"\b(combination|combinations|subject|subjects)\b", user_message, re.IGNORECASE):
        return None
    patterns = (
        r"\bdoes\s+(.+?)\s+(?:offer|have|provide|list|show)\b",
        r"\b(?:combinations?|subjects?)\s+(?:at|for|offered\s+by)\s+(.+?)(?:[?.!,]|$)",
        r"\b(?:at|for)\s+(.+?)(?=\s+(?:offer|offers|have|has|combinations?|subjects?)\b|[?.!,]|$)",
    )
    for pattern in patterns:
        match = re.search(pattern, user_message, re.IGNORECASE)
        if match:
            name = re.sub(r"\s+in\s+.+$", "", match.group(1), flags=re.IGNORECASE)
            name = name.strip(" '“”\"")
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
    for key in ("county", "pathway", "track", "school_name"):
        expected = inferred_args.get(key)
        if expected is None:
            continue
        actual = filters.get(key)
        if not isinstance(actual, str) or " ".join(actual.split()).casefold() != " ".join(str(expected).split()).casefold():
            return False
    if "offset" in inferred_args and result.get("offset") != inferred_args["offset"]:
        return False
    return True


class SchoolFinderAgent:
    """Grounded Qwen3 agent orchestrating Ollama chat and verified School API tools."""

    def __init__(
        self,
        ollama_client: OllamaClient,
        school_client: SchoolAPIClient,
        memory: ConversationStore,
        max_tool_iterations: int = 6,
    ):
        self.ollama_client = ollama_client
        self.school_client = school_client
        self.memory = memory
        self.max_tool_iterations = max(1, max_tool_iterations)

    async def run(
        self,
        user_message: str,
        session_id: Optional[str] = None,
    ) -> dict[str, Any]:
        history = self.memory.get_messages(session_id) if session_id else []

        messages: list[dict[str, Any]] = [
            {"role": "system", "content": SYSTEM_PROMPT},
            *history,
            {"role": "user", "content": user_message},
        ]

        tools_used: list[dict[str, Any]] = []
        last_search_result: Optional[dict[str, Any]] = None
        last_school_details_result: Optional[dict[str, Any]] = None
        last_subject_combinations_result: Optional[dict[str, Any]] = None
        subject_combinations_attempted = False
        search_attempt_failed = False
        details_attempt_failed = False
        last_tool_name: Optional[str] = None
        final_text = ""

        for iteration in range(self.max_tool_iterations):
            response = await self.ollama_client.chat(messages=messages, tools=TOOL_SCHEMAS)
            assistant_msg = response.get("message") or {}
            tool_calls = _extract_tool_calls(assistant_msg)

            if not tool_calls:
                raw_content = str(assistant_msg.get("content") or "")
                final_text = _strip_tool_call_tags(strip_think_tags(raw_content))
                break

            # Append assistant tool request turn before tool results.
            messages.append({
                "role": "assistant",
                "content": strip_think_tags(str(assistant_msg.get("content") or "")),
                "tool_calls": [
                    {"function": {"name": name, "arguments": args}}
                    for name, args in tool_calls
                ],
            })

            for tool_name, tool_args in tool_calls:
                result = await execute_tool(tool_name, tool_args, self.school_client)
                last_tool_name = tool_name
                if tool_name == "search_schools" and result.get("ok") is True:
                    last_search_result = result
                elif tool_name == "search_schools":
                    search_attempt_failed = True
                if tool_name == "get_subject_combinations":
                    subject_combinations_attempted = True
                    if result.get("ok") is True:
                        last_subject_combinations_result = result
                if tool_name == "get_school_details" and result.get("ok") is True:
                    last_school_details_result = result
                elif tool_name == "get_school_details":
                    details_attempt_failed = True
                tools_used.append({
                    "name": tool_name,
                    "arguments": tool_args,
                    "ok": bool(result.get("ok", False)),
                    "error": result.get("error") if not result.get("ok", False) else None,
                })
                messages.append({
                    "role": "tool",
                    "name": tool_name,
                    "content": json.dumps(result, ensure_ascii=False),
                })

        if not final_text and tools_used:
            # Hit iteration cap after tool calls: ask model for a concise final answer without tools.
            messages.append({
                "role": "user",
                "content": (
                    "Please answer the user clearly now using only the tool results already retrieved above. "
                    "Do not call any more tools and do not invent missing information."
                ),
            })
            final_resp = await self.ollama_client.chat(messages=messages, tools=None)
            final_msg = final_resp.get("message") or {}
            final_text = _strip_tool_call_tags(strip_think_tags(str(final_msg.get("content") or "")))

        if not final_text:
            final_text = (
                "I could not generate a complete answer from the available data. "
                "Please rephrase your question or specify details such as a county, school name, or subject combination."
            )

        details_name = _infer_school_details_name(user_message)
        if details_name:
            existing_detail_school = (
                last_school_details_result.get("school")
                if isinstance(last_school_details_result, dict)
                else None
            )
            existing_name = existing_detail_school.get("name") if isinstance(existing_detail_school, dict) else None
            details_are_for_requested_school = (
                isinstance(existing_name, str)
                and existing_name.strip().casefold() == details_name.casefold()
            )
            already_ambiguous = bool(
                isinstance(last_school_details_result, dict)
                and last_school_details_result.get("ambiguous")
            )
            details_attempted = any(item.get("name") == "get_school_details" for item in tools_used)
            if not details_are_for_requested_school and not already_ambiguous and not details_attempted:
                requested_school_id = None
                if last_search_result:
                    for school in last_search_result.get("schools", []):
                        if (
                            isinstance(school, dict)
                            and isinstance(school.get("name"), str)
                            and school["name"].strip().casefold() == details_name.casefold()
                        ):
                            requested_school_id = school.get("school_id")
                            break
                detail_args = (
                    {"school_id": requested_school_id, "combinations_limit": 40}
                    if requested_school_id
                    else {"school_name": details_name, "combinations_limit": 40}
                )
                detail_result = await execute_tool("get_school_details", detail_args, self.school_client)
                last_tool_name = "get_school_details"
                if detail_result.get("ok") is True:
                    last_school_details_result = detail_result
                else:
                    details_attempt_failed = True
                tools_used.append({
                    "name": "get_school_details",
                    "arguments": detail_args,
                    "ok": bool(detail_result.get("ok", False)),
                    "error": detail_result.get("error") if not detail_result.get("ok", False) else None,
                })

        inferred_search_args = None if details_name else _infer_school_search_args(user_message, history)
        search_needs_correction = bool(
            inferred_search_args
            and last_search_result is not None
            and not _search_result_matches_inferred_filters(last_search_result, inferred_search_args)
        )
        if inferred_search_args and (last_search_result is None or search_needs_correction) and not search_attempt_failed:
            result = await execute_tool("search_schools", inferred_search_args, self.school_client)
            last_tool_name = "search_schools"
            if result.get("ok") is True:
                last_search_result = result
            else:
                search_attempt_failed = True
            tools_used.append({
                "name": "search_schools",
                "arguments": inferred_search_args,
                "ok": bool(result.get("ok", False)),
                "error": result.get("error") if not result.get("ok", False) else None,
            })

        if details_name and last_school_details_result is not None:
            formatted_details = _format_school_details_result(last_school_details_result)
            if formatted_details is not None:
                final_text = formatted_details
            elif last_school_details_result.get("ambiguous"):
                pass
            else:
                final_text = f"I couldn't verify subject combinations for {details_name} from the school database."
        elif details_name and details_attempt_failed:
            final_text = f"I couldn't verify subject combinations for {details_name} from the school database."
        elif last_tool_name == "get_school_details" and last_school_details_result is not None:
            formatted_details = _format_school_details_result(last_school_details_result)
            if formatted_details is not None:
                final_text = formatted_details
        elif last_subject_combinations_result is not None:
            final_text = _format_subject_combinations_result(last_subject_combinations_result)
        elif last_search_result is not None:
            final_text = _format_school_search_result(last_search_result)
        elif subject_combinations_attempted:
            final_text = "I couldn't verify the requested subject combinations from the school database just now."
        elif search_attempt_failed and inferred_search_args:
            final_text = "I couldn't check the school database just now. Please try again shortly."

        kjsea_answer = _format_basic_kjsea_answer(user_message)
        if kjsea_answer and not inferred_search_args and not details_name:
            final_text = kjsea_answer

        sid = self.memory.ensure_session(session_id)
        self.memory.append_message(sid, "user", user_message)
        self.memory.append_message(sid, "assistant", final_text)

        return {
            "session_id": sid,
            "input": user_message,
            "response": final_text,
            "model": self.ollama_client.model,
            "tools_used": tools_used,
        }
