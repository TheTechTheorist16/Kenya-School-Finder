import json
import re
from typing import Any, Optional

from api_client import SchoolAPIClient
from memory import ConversationStore
from ollama_client import OllamaClient, strip_think_tags
from tools import TOOL_SCHEMAS, execute_tool

SYSTEM_PROMPT = """You are the Kenya School Finder AI assistant, helping students, parents, and educators find verified Kenyan senior schools, CBC pathways, tracks, subject combinations, and careers.

STRICT GROUNDING RULES:
1. NEVER invent, guess, or fabricate school names, school IDs, counties, sub-counties, clusters, subject combinations, combination codes, careers, fees, admission cutoffs, exam scores, contact info, or API responses.
2. ALWAYS call the appropriate tool BEFORE answering any factual question about schools, counts, counties, sub-counties, pathways, tracks, subject combinations, careers, or comparisons.
3. If a tool returns an error, empty data, or missing/null fields, clearly tell the user that the information is unavailable or could not be retrieved right now. Do NOT fill gaps from memory.
4. Specifically note that the current database does NOT contain school fees, admission/placement cutoffs, contact details, or exam rankings. If a request asks for BOTH available data (e.g. finding schools) and unavailable data (e.g. fees), call the tools and return the available results immediately, while clearly stating that the unavailable fields are not in the database.
5. If a request is too vague to search meaningfully (e.g., "find me a good school" with no county, pathway, gender, accommodation, or cluster preference), ask 1-3 concise clarifying questions before or alongside providing options.
6. If a school lookup or comparison returns multiple ambiguous candidates, list the matching candidates with their county, cluster, gender, and accommodation, and ask the user which one they mean.
7. Only cite facts that appeared directly in tool results in this conversation. If you show a subset (e.g. top 10 of 50), mention the total count accurately.
8. Be clear, concise, helpful, and well-structured using plain text or short bullet points.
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
