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
- KJSEA measures learner competencies, gives feedback, and is designed to guide pathway choice. Do not claim that one KJSEA score or cut-off alone determines a pathway or school placement. The school database does not contain placement results, current placement rules, or personal learner records.
- The three pathways are STEM (Science, Technology, Engineering and Mathematics), Social Sciences, and Arts & Sports Science. Present them as different routes with no hierarchy: one is not inherently better or more prestigious than another.
- As a simple orientation, STEM often suits interests in science, technology, practical problem-solving and technical work; Social Sciences often suits interests in people, society, languages, humanities and business; Arts & Sports Science often suits creative expression, performance and sport. These are starting points, not eligibility rules. Tracks and subject combinations vary; use the database tools for current names and exact combinations.
- Subject choices can connect to future study and careers, but a pathway or combination does not guarantee admission, qualification, employment, or success. Do not state course prerequisites unless verified from a current official source; the school database does not provide those prerequisites.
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
12. Be clear, concise, helpful, and well-structured using short paragraphs or bullets when useful. Avoid repeating generic advice.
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
