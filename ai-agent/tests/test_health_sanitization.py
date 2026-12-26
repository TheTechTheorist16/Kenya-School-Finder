import json
import sys
import unittest
from pathlib import Path

AGENT_DIR = Path(__file__).resolve().parents[1]
if str(AGENT_DIR) not in sys.path:
    sys.path.insert(0, str(AGENT_DIR))

from main import create_app
from memory import ConversationStore


class FakeOllama:
    model = "qwen3:8b"
    base_url = "http://private-ollama.internal:11434"

    async def health_check(self):
        return {
            "reachable": True,
            "model_available": True,
            "url": self.base_url,
        }


class FakeSchoolAPI:
    base_url = "http://private-schools.internal:8000"

    async def health_check(self):
        return {"reachable": True, "url": self.base_url}


class TestHealthSanitization(unittest.TestCase):
    def test_health_response_does_not_return_internal_urls(self):
        app = create_app(
            school_client=FakeSchoolAPI(),
            ollama_client=FakeOllama(),
            memory=ConversationStore(),
        )
        endpoint = next(route.endpoint for route in app.routes if getattr(route, "path", None) == "/health")

        pending = endpoint(check_dependencies=True)
        try:
            pending.send(None)
            self.fail("The fake dependency health checks should complete without network I/O.")
        except StopIteration as completed:
            response = completed.value
        serialized = json.dumps(response)

        self.assertEqual(response["status"], "healthy")
        self.assertTrue(response["dependencies"]["ollama"]["reachable"])
        self.assertTrue(response["dependencies"]["school_api"]["reachable"])
        self.assertNotIn("private-ollama.internal", serialized)
        self.assertNotIn("private-schools.internal", serialized)
        self.assertNotIn("url", response["dependencies"]["ollama"])
        self.assertNotIn("url", response["dependencies"]["school_api"])


if __name__ == "__main__":
    unittest.main()
