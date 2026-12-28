"""Regression tests for named-school location, overview, search, and comparison queries.

Backed by real read-only rows from Backend/schools.db via an ephemeral local HTTP server.
Run with:
    python -m unittest discover -s ai-agent/tests -p "test_*.py" -v
"""

import asyncio
import json
import sqlite3
import sys
import threading
import unittest
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any, Optional
from urllib.parse import parse_qs, urlparse

AGENT_DIR = Path(__file__).resolve().parents[1]
if str(AGENT_DIR) not in sys.path:
    sys.path.insert(0, str(AGENT_DIR))

from agent import (
    SchoolFinderAgent,
    _infer_school_location_name,
    _infer_school_overview_name,
    _infer_school_search_args,
    _is_school_comparison_request,
)
from api_client import SchoolAPIClient
from memory import ConversationStore
from tools import execute_tool

DB_PATH = Path(__file__).resolve().parents[2] / "Backend" / "schools.db"


class ReadOnlySchoolsServer:
    """Minimal read-only HTTP server matching the KSF API contract backed by real schools.db."""

    def __init__(self, db_path: Path = DB_PATH):
        self.db_path = Path(db_path)
        self._server: Optional[ThreadingHTTPServer] = None
        self._thread: Optional[threading.Thread] = None

    @property
    def url(self) -> str:
        assert self._server is not None
        host, port = self._server.server_address
        return f"http://{host}:{port}"

    def _connect(self) -> sqlite3.Connection:
        conn = sqlite3.connect(f"file:{self.db_path}?mode=ro", uri=True)
        conn.row_factory = sqlite3.Row
        return conn

    def __enter__(self):
        parent = self

        class Handler(BaseHTTPRequestHandler):
            def log_message(self, format, *args):
                return

            def _send(self, status: int, data: Any):
                body = json.dumps(data).encode("utf-8")
                self.send_response(status)
                self.send_header("Content-Type", "application/json")
                self.send_header("Content-Length", str(len(body)))
                self.end_headers()
                self.wfile.write(body)

            def do_GET(self):
                parsed = urlparse(self.path)
                path = parsed.path
                qs = parse_qs(parsed.query)
                q1 = lambda k: qs[k][0] if qs.get(k) else None

                conn = parent._connect()
                try:
                    cur = conn.cursor()

                    if path == "/school-search":
                        q = (q1("q") or "").strip()
                        rows = cur.execute(
                            "SELECT school_id, name, county, sub_county, cluster, gender, accommodation, category "
                            "FROM schools WHERE name LIKE ? ORDER BY name LIMIT 20",
                            (f"%{q}%",),
                        ).fetchall()
                        return self._send(200, [dict(r) for r in rows])

                    if path.startswith("/schools/"):
                        school_id = path[len("/schools/"):]
                        school = cur.execute(
                            "SELECT * FROM schools WHERE school_id = ?",
                            (school_id,),
                        ).fetchone()
                        if not school:
                            return self._send(404, {"detail": "School not found"})
                        combos = [
                            dict(r)
                            for r in cur.execute(
                                """
                                SELECT c.government_id, c.combination_code AS code, c.combination_name AS name,
                                       c.pathway, c.track, sc.cluster, sc.category, sc.gender, sc.accommodation
                                FROM school_combinations sc
                                JOIN subject_combinations c ON c.government_id = sc.government_id
                                WHERE sc.school_id = ?
                                """,
                                (school_id,),
                            ).fetchall()
                        ]
                        stem = sum(1 for c in combos if "stem" in (c["pathway"] or "").lower())
                        social = sum(1 for c in combos if "social" in (c["pathway"] or "").lower())
                        arts = sum(1 for c in combos if "arts" in (c["pathway"] or "").lower())
                        out = dict(school)
                        out.pop("id", None)
                        out["stats"] = {"stem": stem, "social": social, "arts": arts, "total": len(combos)}
                        out["combinations"] = combos
                        return self._send(200, out)

                    if path == "/search":
                        sql = "SELECT * FROM schools WHERE 1=1"
                        params: list[Any] = []
                        county = q1("county")
                        school_name = q1("school_name")
                        gender = (q1("gender") or "").strip().upper()
                        accommodation = (q1("accommodation") or "").strip().upper()
                        if county:
                            sql += " AND UPPER(TRIM(county)) = ?"
                            params.append(county.strip().upper())
                        if school_name:
                            sql += " AND name LIKE ?"
                            params.append(f"%{school_name.strip()}%")
                        schools = cur.execute(sql, params).fetchall()
                        results = []
                        for s in schools:
                            if gender and (s["gender"] or "").strip().upper() != gender:
                                continue
                            if accommodation and (s["accommodation"] or "").strip().upper() != accommodation:
                                continue
                            results.append({
                                "school_id": s["school_id"],
                                "name": s["name"],
                                "region": s["region"],
                                "county": s["county"],
                                "sub_county": s["sub_county"],
                                "cluster": s["cluster"],
                                "category": s["category"],
                                "gender": s["gender"],
                                "accommodation": s["accommodation"],
                                "institution_type": s["institution_type"],
                                "disability_type": s["disability_type"],
                                "matching_combinations": [],
                                "match_count": 0,
                            })
                        return self._send(200, results)

                    return self._send(404, {"detail": f"Unknown path {path}"})
                finally:
                    conn.close()

        self._server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
        self._thread = threading.Thread(target=self._server.serve_forever, daemon=True)
        self._thread.start()
        return self

    def __exit__(self, exc_type, exc, tb):
        if self._server:
            self._server.shutdown()
            self._server.server_close()
        if self._thread:
            self._thread.join(timeout=3)


class StubCloudflareClient:
    """Scripted stand-in returning OpenAI-compatible choices for deterministic routing tests."""

    def __init__(self, script: list[dict[str, Any]], model: str = "@cf/google/gemma-4-26b-a4b-it"):
        self._script = list(script)
        self.model = model
        self.calls: list[list[dict[str, Any]]] = []

    async def chat(self, messages: list[dict[str, Any]], tools=None) -> dict[str, Any]:
        self.calls.append(messages)
        if self._script:
            return {"choices": [{"message": self._script.pop(0)}]}
        return {"choices": [{"message": {"role": "assistant", "content": "Fallback model reply."}}]}


class TestNamedSchoolQueries(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.server = ReadOnlySchoolsServer()
        cls.server.__enter__()
        cls.school_client = SchoolAPIClient(cls.server.url, timeout=10.0)

    @classmethod
    def tearDownClass(cls):
        cls.server.__exit__(None, None, None)

    def _make_agent(self, script: list[dict[str, Any]]) -> SchoolFinderAgent:
        return SchoolFinderAgent(
            cloudflare_client=StubCloudflareClient(script),
            school_client=self.school_client,
            memory=ConversationStore(),
        )

    def test_intent_helpers_distinguish_named_vs_general(self):
        self.assertEqual(
            _infer_school_location_name("Where is Baricho Boys School located?"),
            "Baricho Boys School",
        )
        self.assertIsNone(
            _infer_school_search_args("Where is Baricho Boys School located?", [])
        )
        self.assertEqual(
            _infer_school_overview_name("Tell me about Baricho Boys."),
            "Baricho Boys",
        )
        self.assertIsNone(
            _infer_school_search_args("Tell me about Baricho Boys.", [])
        )
        self.assertIsNone(
            _infer_school_location_name("Where are boys' schools in Kirinyaga located?")
        )
        self.assertIsNone(
            _infer_school_overview_name("Tell me about STEM.")
        )
        self.assertTrue(
            _is_school_comparison_request("Compare Baricho Boys and Kerugoya Boys.")
        )
        self.assertIsNone(
            _infer_school_search_args("Compare Baricho Boys and Kerugoya Boys.", [])
        )
        search_args = _infer_school_search_args("Find boys' schools in Kirinyaga.", [])
        self.assertEqual(search_args["county"], "KIRINYAGA")
        self.assertEqual(search_args["gender"], "BOYS")

    def test_1_where_is_baricho_boys_school_located_even_if_model_misroutes(self):
        # Simulate the exact bug: model mistakenly calls search_schools(gender="BOYS")
        agent = self._make_agent([
            {
                "role": "assistant",
                "content": None,
                "tool_calls": [
                    {
                        "id": "call_bad",
                        "function": {"name": "search_schools", "arguments": '{"gender": "BOYS"}'},
                    }
                ],
            },
            {
                "role": "assistant",
                "content": "Here are hundreds of boys schools...",
            },
        ])
        res = asyncio.run(agent.run("Where is Baricho Boys School located?"))
        self.assertIn("BARICHO BOYS", res["response"])
        self.assertIn("Kirinyaga County", res["response"])
        self.assertIn("not available in the current school database", res["response"])
        self.assertNotIn("hundreds of boys schools", res["response"])
        self.assertTrue(any(t["name"] == "get_school_details" and t["ok"] for t in res["tools_used"]))

    def test_2_tell_me_about_baricho_boys(self):
        # Model fails to call any tool — agent must still resolve BARICHO BOYS via get_school_details
        agent = self._make_agent([
            {"role": "assistant", "content": "I can help with that."},
        ])
        res = asyncio.run(agent.run("Tell me about Baricho Boys."))
        self.assertIn("BARICHO BOYS", res["response"])
        self.assertIn("Kirinyaga County", res["response"])
        self.assertIn("Boys", res["response"])
        self.assertIn("Boarding", res["response"])
        self.assertIn("C1", res["response"])
        self.assertTrue(any(t["name"] == "get_school_details" and t["ok"] for t in res["tools_used"]))
        self.assertFalse(any(t["name"] == "search_schools" for t in res["tools_used"]))

    def test_3_find_boys_schools_in_kirinyaga(self):
        agent = self._make_agent([
            {"role": "assistant", "content": "Searching..."},
        ])
        res = asyncio.run(agent.run("Find boys' schools in Kirinyaga."))
        self.assertIn("16 matching schools", res["response"])
        self.assertIn("Kirinyaga County", res["response"])
        self.assertTrue(any(t["name"] == "search_schools" and t["ok"] for t in res["tools_used"]))

    def test_4_compare_baricho_boys_and_kerugoya_boys(self):
        # Even if model misses compare_schools, agent runs it and does NOT fall back to gender=BOYS search
        agent = self._make_agent([
            {"role": "assistant", "content": "Comparing..."},
        ])
        res = asyncio.run(agent.run("Compare Baricho Boys and Kerugoya Boys."))
        self.assertIn("BARICHO BOYS", res["response"])
        self.assertIn("KERUGOYA BOYS", res["response"])
        self.assertIn("Kirinyaga County", res["response"])
        self.assertIn("Shared subject combinations:", res["response"])
        self.assertTrue(any(t["name"] == "compare_schools" and t["ok"] for t in res["tools_used"]))
        self.assertFalse(any(t["name"] == "search_schools" for t in res["tools_used"]))

    def test_ambiguous_school_location_asks_for_clarification(self):
        agent = self._make_agent([
            {"role": "assistant", "content": "Checking..."},
        ])
        res = asyncio.run(agent.run("Where is Baricho School located?"))
        self.assertIn("multiple schools matching", res["response"].lower())
        self.assertIn("BARICHO BOYS", res["response"])
        self.assertIn("BARICHO SECONDARY", res["response"])
        self.assertIn("Which one did you mean?", res["response"])

    def test_not_found_school_does_not_return_unrelated_schools(self):
        agent = self._make_agent([
            {"role": "assistant", "content": "Checking..."},
        ])
        res = asyncio.run(agent.run("Where is Atlantis Imaginary Boys School located?"))
        self.assertIn("couldn't find a school matching", res["response"].lower())
        self.assertIn("Atlantis Imaginary Boys School", res["response"])
        self.assertFalse(any(t["name"] == "search_schools" for t in res["tools_used"]))

    def test_followup_gender_refinement_still_works(self):
        history = [
            {"role": "user", "content": "Find girls' boarding schools in Kirinyaga."},
            {"role": "assistant", "content": "I found matching schools in Kirinyaga County."},
        ]
        args = _infer_school_search_args("What about boys?", history)
        self.assertEqual(args["county"], "KIRINYAGA")
        self.assertEqual(args["accommodation"], "BOARDING")
        self.assertEqual(args["gender"], "BOYS")

    def test_tool_fallback_preserves_gender_word(self):
        # Raw "Baricho Boys School" has 0 rows in schools.db, fallback "Baricho Boys" matches uniquely
        res = asyncio.run(
            execute_tool("get_school_details", {"school_name": "Baricho Boys School"}, self.school_client)
        )
        self.assertTrue(res["ok"])
        self.assertEqual(res["school"]["name"], "BARICHO BOYS")
        self.assertEqual(res["school"]["county"], "KIRINYAGA")


if __name__ == "__main__":
    unittest.main()
