import asyncio
import json
import sys
import threading
import time
import unittest
import urllib.error
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from unittest.mock import patch

AGENT_DIR = Path(__file__).resolve().parents[1]
if str(AGENT_DIR) not in sys.path:
    sys.path.insert(0, str(AGENT_DIR))
TESTS_DIR = Path(__file__).resolve().parent
if str(TESTS_DIR) not in sys.path:
    sys.path.insert(0, str(TESTS_DIR))

from agent import SchoolFinderAgent
from api_client import SchoolAPIClient
from asgi_helper import sync_asgi_request
from main import create_app
from memory import ConversationStore
from ollama_client import (
    OllamaClient,
    OllamaError,
    OllamaModelNotFoundError,
    OllamaTimeoutError,
    OllamaUnavailableError,
    strip_think_tags,
)
from real_db_api_server import RealSchoolAPIServer


class MockOllamaServer:
    """Ephemeral HTTP server mimicking Ollama /api/chat and /api/tags."""

    def __init__(
        self,
        *,
        chat_responses=None,
        models=None,
        force_status=None,
        malformed_json=False,
        delay_seconds=0.0,
        reject_think_once=False,
    ):
        self.chat_responses = list(chat_responses or [])
        self.models = models if models is not None else [{"name": "qwen3:8b"}]
        self.force_status = force_status
        self.malformed_json = malformed_json
        self.delay_seconds = delay_seconds
        self.reject_think_once = reject_think_once
        self.received_payloads = []
        self._server = None
        self._thread = None

    @property
    def url(self):
        host, port = self._server.server_address
        return f"http://{host}:{port}"

    def __enter__(self):
        parent = self

        class Handler(BaseHTTPRequestHandler):
            def log_message(self, format, *args):
                return

            def _send(self, status, data):
                if parent.delay_seconds:
                    time.sleep(parent.delay_seconds)
                body = b"{invalid" if parent.malformed_json else json.dumps(data).encode("utf-8")
                try:
                    self.send_response(status)
                    self.send_header("Content-Type", "application/json")
                    self.send_header("Content-Length", str(len(body)))
                    self.end_headers()
                    self.wfile.write(body)
                except (BrokenPipeError, ConnectionAbortedError, ConnectionResetError):
                    return

            def do_GET(self):
                if parent.force_status:
                    return self._send(parent.force_status, {"error": f"Injected {parent.force_status}"})
                if self.path == "/api/tags":
                    return self._send(200, {"models": parent.models})
                return self._send(404, {"error": "not found"})

            def do_POST(self):
                length = int(self.headers.get("Content-Length", "0"))
                raw = self.rfile.read(length).decode("utf-8")
                payload = json.loads(raw) if raw else {}
                parent.received_payloads.append(payload)

                if parent.force_status:
                    return self._send(parent.force_status, {"error": f"Injected {parent.force_status}"})

                if parent.reject_think_once and "think" in payload:
                    parent.reject_think_once = False
                    return self._send(400, {"error": "unknown field 'think'"})

                if self.path == "/api/chat":
                    if parent.chat_responses:
                        return self._send(200, parent.chat_responses.pop(0))
                    return self._send(200, {"message": {"role": "assistant", "content": "Default response"}})

                return self._send(404, {"error": "not found"})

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


class TestOllamaClientAndMemory(unittest.TestCase):
    def test_strip_think_tags(self):
        self.assertEqual(strip_think_tags("<think>secret</think>Hello!"), "Hello!")
        self.assertEqual(strip_think_tags("Before <think>unclosed"), "Before")
        self.assertEqual(strip_think_tags("No tags here"), "No tags here")

    def test_conversation_store_bounds_and_isolation(self):
        store = ConversationStore(max_sessions=2, max_messages=3)
        s1 = store.ensure_session("s1")
        s2 = store.ensure_session("s2")
        store.append_message(s1, "user", "m1")
        store.append_message(s1, "assistant", "m2")
        store.append_message(s1, "user", "m3")
        store.append_message(s1, "assistant", "m4")
        self.assertEqual(len(store.get_messages(s1)), 3)
        self.assertEqual(store.get_messages(s1)[0]["content"], "m2")

        # Ensure LRU eviction drops s2 when s3 is added (s1 was just accessed).
        store.ensure_session("s3")
        self.assertTrue(store.has_session(s1))
        self.assertFalse(store.has_session(s2))
        self.assertTrue(store.delete_session(s1))
        self.assertFalse(store.delete_session("missing"))

    def test_ollama_think_fallback(self):
        with MockOllamaServer(
            reject_think_once=True,
            chat_responses=[{"message": {"role": "assistant", "content": "ok"}}],
        ) as srv:
            client = OllamaClient(srv.url, "qwen3:8b", think=False)
            resp = asyncio.run(client.chat([{"role": "user", "content": "hi"}]))
            self.assertEqual(resp["message"]["content"], "ok")
            self.assertEqual(len(srv.received_payloads), 2)
            self.assertIn("think", srv.received_payloads[0])
            self.assertNotIn("think", srv.received_payloads[1])

    def test_ollama_errors(self):
        with MockOllamaServer(force_status=500) as srv:
            client = OllamaClient(srv.url, "qwen3:8b")
            with self.assertRaises(OllamaError):
                asyncio.run(client.chat([{"role": "user", "content": "hi"}]))

        with MockOllamaServer(force_status=404) as srv:
            client = OllamaClient(srv.url, "missing:model")
            with self.assertRaises(OllamaModelNotFoundError):
                asyncio.run(client.chat([{"role": "user", "content": "hi"}]))

        with MockOllamaServer(malformed_json=True) as srv:
            client = OllamaClient(srv.url, "qwen3:8b")
            with self.assertRaises(OllamaError):
                asyncio.run(client.chat([{"role": "user", "content": "hi"}]))

        with MockOllamaServer(delay_seconds=0.8) as srv:
            client = OllamaClient(srv.url, "qwen3:8b", timeout=0.1)
            with self.assertRaises(OllamaTimeoutError):
                asyncio.run(client.chat([{"role": "user", "content": "hi"}]))

        with patch("urllib.request.urlopen", side_effect=urllib.error.URLError(ConnectionRefusedError("refused"))):
            bad_client = OllamaClient("http://127.0.0.1:1", "qwen3:8b", timeout=1.0)
            with self.assertRaises(OllamaUnavailableError):
                asyncio.run(bad_client.chat([{"role": "user", "content": "hi"}]))


class TestAgentAndEndpoints(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.school_server = RealSchoolAPIServer()
        cls.school_server.__enter__()

    @classmethod
    def tearDownClass(cls):
        cls.school_server.__exit__(None, None, None)

    def test_health_and_tools_endpoints(self):
        with MockOllamaServer(models=[{"name": "qwen3:8b"}]) as o_srv:
            app = create_app(
                school_client=SchoolAPIClient(self.school_server.url),
                ollama_client=OllamaClient(o_srv.url, "qwen3:8b"),
            )
            status, body, _ = sync_asgi_request(app, "GET", "/health")
            self.assertEqual(status, 200)
            self.assertEqual(body["status"], "healthy")
            self.assertNotIn("ollama_url", body)
            self.assertNotIn("school_api_url", body)
            self.assertEqual(body["model"], "qwen3:8b")

            status, body, _ = sync_asgi_request(
                app, "GET", "/health", query={"check_dependencies": "true"}
            )
            self.assertEqual(status, 200)
            self.assertEqual(body["status"], "healthy")
            self.assertTrue(body["dependencies"]["ollama"]["model_available"])
            self.assertTrue(body["dependencies"]["school_api"]["reachable"])
            self.assertNotIn("url", body["dependencies"]["ollama"])
            self.assertNotIn("url", body["dependencies"]["school_api"])

            status, body, _ = sync_asgi_request(app, "GET", "/tools")
            self.assertEqual(status, 200)
            names = {t["name"] for t in body["tools"]}
            self.assertIn("search_schools", names)
            self.assertIn("compare_schools", names)
            self.assertIn("get_statistics", names)

    def test_chat_cors_preflight_from_local_frontend(self):
        app = create_app(
            school_client=SchoolAPIClient(self.school_server.url),
            ollama_client=OllamaClient("http://127.0.0.1:1", "qwen3:8b"),
        )
        status, _, headers = sync_asgi_request(
            app,
            "OPTIONS",
            "/chat",
            headers={
                "Origin": "http://localhost:8080",
                "Access-Control-Request-Method": "POST",
                "Access-Control-Request-Headers": "content-type,x-session-token",
            },
        )

        self.assertEqual(status, 200)
        self.assertEqual(headers.get("access-control-allow-origin"), "http://localhost:8080")
        self.assertIn("POST", headers.get("access-control-allow-methods", ""))
        allowed_headers = headers.get("access-control-allow-headers", "").lower()
        self.assertIn("content-type", allowed_headers)
        self.assertIn("x-session-token", allowed_headers)
        self.assertNotIn("access-control-allow-credentials", headers)

    def test_health_degraded_when_model_missing(self):
        with MockOllamaServer(models=[{"name": "other:latest"}]) as o_srv:
            app = create_app(
                school_client=SchoolAPIClient(self.school_server.url),
                ollama_client=OllamaClient(o_srv.url, "qwen3:8b"),
            )
            status, body, _ = sync_asgi_request(
                app, "GET", "/health", query={"check_dependencies": "true"}
            )
            self.assertEqual(status, 200)
            self.assertEqual(body["status"], "degraded")
            self.assertFalse(body["dependencies"]["ollama"]["model_available"])

    def test_chat_empty_message_returns_400(self):
        with MockOllamaServer() as o_srv:
            app = create_app(
                school_client=SchoolAPIClient(self.school_server.url),
                ollama_client=OllamaClient(o_srv.url, "qwen3:8b"),
            )
            status, body, _ = sync_asgi_request(app, "POST", "/chat", json_body={"message": "   "})
            self.assertEqual(status, 400)
            self.assertIn("empty", body["detail"].lower())

    def test_chat_tool_call_and_multi_turn_context(self):
        responses = [
            {
                "message": {
                    "role": "assistant",
                    "content": "<think>Need stats</think>",
                    "tool_calls": [{"function": {"name": "get_statistics", "arguments": {}}}],
                }
            },
            {
                "message": {
                    "role": "assistant",
                    "content": "<think>Done</think>There are 9,211 schools and 418 combinations in the database.",
                }
            },
            {
                "message": {
                    "role": "assistant",
                    "content": "You just asked about database statistics.",
                }
            },
        ]
        with MockOllamaServer(chat_responses=responses) as o_srv:
            app = create_app(
                school_client=SchoolAPIClient(self.school_server.url),
                ollama_client=OllamaClient(o_srv.url, "qwen3:8b"),
            )
            st1, b1, _ = sync_asgi_request(app, "POST", "/chat", json_body={"message": "How many schools?"})
            self.assertEqual(st1, 200)
            self.assertEqual(b1["input"], "How many schools?")
            self.assertIn("9,211", b1["response"])
            self.assertNotIn("<think>", b1["response"])
            self.assertEqual(len(b1["tools_used"]), 1)
            self.assertEqual(b1["tools_used"][0]["name"], "get_statistics")
            self.assertTrue(b1["tools_used"][0]["ok"])
            sid = b1["session_id"]
            token = b1["session_token"]
            self.assertTrue(token)

            # Session IDs alone must not grant access.
            gst, _, _ = sync_asgi_request(app, "GET", f"/conversations/{sid}")
            self.assertEqual(gst, 404)
            dst, _, _ = sync_asgi_request(app, "DELETE", f"/conversations/{sid}")
            self.assertEqual(dst, 404)
            st_unauthorized, _, _ = sync_asgi_request(
                app, "POST", "/chat", json_body={"message": "What did I ask?", "session_id": sid}
            )
            self.assertEqual(st_unauthorized, 404)

            # The token authorizes a follow-up and preserves the conversation context.
            st2, b2, _ = sync_asgi_request(
                app,
                "POST",
                "/chat",
                json_body={"message": "What did I ask?", "session_id": sid},
                headers={"X-Session-Token": token},
            )
            self.assertEqual(st2, 200)
            self.assertEqual(b2["session_id"], sid)
            sent_roles = [m["role"] for m in o_srv.received_payloads[2]["messages"]]
            self.assertEqual(sent_roles, ["system", "user", "assistant", "user"])

            # Verify conversation GET and DELETE require the same capability.
            gst, gbody, _ = sync_asgi_request(
                app, "GET", f"/conversations/{sid}", headers={"X-Session-Token": token}
            )
            self.assertEqual(gst, 200)
            self.assertEqual(gbody["message_count"], 4)

            dst, dbody, _ = sync_asgi_request(
                app, "DELETE", f"/conversations/{sid}", headers={"X-Session-Token": token}
            )
            self.assertEqual(dst, 200)
            self.assertEqual(dbody["status"], "deleted")

            mst, _, _ = sync_asgi_request(app, "GET", f"/conversations/{sid}")
            self.assertEqual(mst, 404)

    def test_xml_tool_call_fallback_and_stringified_args(self):
        responses = [
            {
                "message": {
                    "role": "assistant",
                    "content": '<tool_call>{"name": "get_tracks", "arguments": {"pathway": "STEM"}}</tool_call>',
                }
            },
            {
                "message": {
                    "role": "assistant",
                    "content": "STEM tracks include Pure Sciences and Applied Sciences.",
                }
            },
        ]
        with MockOllamaServer(chat_responses=responses) as o_srv:
            agent = SchoolFinderAgent(
                ollama_client=OllamaClient(o_srv.url, "qwen3:8b"),
                school_client=SchoolAPIClient(self.school_server.url),
                memory=ConversationStore(),
            )
            res = asyncio.run(agent.run("What tracks are in STEM?"))
            self.assertEqual(res["tools_used"][0]["name"], "get_tracks")
            self.assertTrue(res["tools_used"][0]["ok"])

    def test_max_tool_iterations_guard(self):
        looping = [
            {
                "message": {
                    "role": "assistant",
                    "tool_calls": [{"function": {"name": "get_pathways", "arguments": "{}"}}],
                }
            },
            {
                "message": {
                    "role": "assistant",
                    "tool_calls": [{"function": {"name": "get_pathways", "arguments": "{}"}}],
                }
            },
            {
                "message": {
                    "role": "assistant",
                    "content": "Pathways retrieved from the database.",
                }
            },
        ]
        with MockOllamaServer(chat_responses=looping) as o_srv:
            agent = SchoolFinderAgent(
                ollama_client=OllamaClient(o_srv.url, "qwen3:8b"),
                school_client=SchoolAPIClient(self.school_server.url),
                memory=ConversationStore(),
                max_tool_iterations=2,
            )
            res = asyncio.run(agent.run("List pathways"))
            self.assertEqual(len(res["tools_used"]), 2)
            self.assertIn("Pathways retrieved", res["response"])

    def test_chat_maps_ollama_failures_to_http_codes(self):
        # Unreachable -> 503
        with patch("urllib.request.urlopen", side_effect=urllib.error.URLError(ConnectionRefusedError("refused"))):
            app_down = create_app(
                school_client=SchoolAPIClient(self.school_server.url),
                ollama_client=OllamaClient("http://127.0.0.1:1", "qwen3:8b", timeout=1.0),
            )
            st, _, _ = sync_asgi_request(app_down, "POST", "/chat", json_body={"message": "hello"})
            self.assertEqual(st, 503)
            # Failed requests must not leave orphan sessions behind.
            self.assertEqual(app_down.state.memory.list_session_count(), 0)

        # Timeout -> 504
        with MockOllamaServer(delay_seconds=0.8) as slow_srv:
            app_slow = create_app(
                school_client=SchoolAPIClient(self.school_server.url),
                ollama_client=OllamaClient(slow_srv.url, "qwen3:8b", timeout=0.1),
            )
            st, _, _ = sync_asgi_request(app_slow, "POST", "/chat", json_body={"message": "hello"})
            self.assertEqual(st, 504)

        # HTTP 500 -> 502
        with MockOllamaServer(force_status=500) as err_srv:
            app_err = create_app(
                school_client=SchoolAPIClient(self.school_server.url),
                ollama_client=OllamaClient(err_srv.url, "qwen3:8b"),
            )
            st, _, _ = sync_asgi_request(app_err, "POST", "/chat", json_body={"message": "hello"})
            self.assertEqual(st, 502)

    def test_session_id_and_url_scheme_validation(self):
        with self.assertRaises(ValueError):
            OllamaClient("file:///tmp/x", "qwen3:8b")

        with MockOllamaServer() as o_srv:
            app = create_app(
                school_client=SchoolAPIClient(self.school_server.url),
                ollama_client=OllamaClient(o_srv.url, "qwen3:8b"),
            )
            for bad_id in ["bad id", "a..b", "bad;id", "", "   "]:
                st, _, _ = sync_asgi_request(app, "POST", "/chat", json_body={"message": "hi", "session_id": bad_id})
                self.assertEqual(st, 400, f"Expected 400 for session_id={bad_id!r}, got {st}")
                st, _, _ = sync_asgi_request(app, "GET", f"/conversations/{bad_id}")
                self.assertIn(st, (400, 404)) if bad_id == "" else self.assertEqual(st, 400)
                st, _, _ = sync_asgi_request(app, "DELETE", f"/conversations/{bad_id}")
                self.assertIn(st, (400, 404)) if bad_id == "" else self.assertEqual(st, 400)

            # Explicitly None creates a new session normally.
            st_none, body_none, _ = sync_asgi_request(
                app, "POST", "/chat", json_body={"message": "hi", "session_id": None}
            )
            self.assertEqual(st_none, 200)
            self.assertTrue(bool(body_none["session_id"]))
            self.assertEqual(body_none["input"], "hi")
            self.assertIn("response", body_none)

            # A supplied session ID cannot create or claim a session without a token.
            st_valid, body_valid, _ = sync_asgi_request(
                app, "POST", "/chat", json_body={"message": "hello", "session_id": "valid-session_123"}
            )
            self.assertEqual(st_valid, 404)


if __name__ == "__main__":
    unittest.main()
