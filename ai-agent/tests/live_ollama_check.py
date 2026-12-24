"""Manual live integration test script for real local Ollama (qwen3:8b) + real backend/schools.db.

Run directly with:
    python ai-agent/tests/live_ollama_check.py
"""

import os
import sys
from pathlib import Path

AGENT_DIR = Path(__file__).resolve().parents[1]
TESTS_DIR = Path(__file__).resolve().parent
if str(AGENT_DIR) not in sys.path:
    sys.path.insert(0, str(AGENT_DIR))
if str(TESTS_DIR) not in sys.path:
    sys.path.insert(0, str(TESTS_DIR))

from api_client import SchoolAPIClient
from asgi_helper import sync_asgi_request
from config import OLLAMA_MODEL, OLLAMA_URL
from main import create_app
from ollama_client import OllamaClient
from real_db_api_server import RealSchoolAPIServer


def main():
    model = os.environ.get("OLLAMA_MODEL", OLLAMA_MODEL)
    ollama_url = os.environ.get("OLLAMA_URL", OLLAMA_URL)

    prompts = [
        ("stats", "How many schools and subject combinations are in the database?"),
        ("search_and_fees", "Find 3 C1 boys boarding schools in Nairobi offering STEM, and tell me their annual school fees."),
        ("compare", "Compare CHAVAKALI HIGH SCHOOL and MUSINGU HIGH SCH."),
        ("vague", "Find me a good school."),
        ("careers", "What careers are currently stored in the database?"),
    ]

    with RealSchoolAPIServer() as school_srv:
        app = create_app(
            school_client=SchoolAPIClient(school_srv.url, timeout=20.0),
            ollama_client=OllamaClient(ollama_url, model, timeout=180.0, think=False),
        )

        st, health, _ = sync_asgi_request(
            app, "GET", "/health", query={"check_dependencies": "true"}
        )
        print(f"HEALTH ({st}): {health}")
        if health.get("status") != "healthy":
            print("Dependencies are not fully healthy; aborting live check.")
            sys.exit(1)

        session_id = None
        for label, prompt in prompts:
            payload = {"message": prompt}
            if session_id and label == "compare":
                payload["session_id"] = session_id
            st, body, _ = sync_asgi_request(app, "POST", "/chat", json_body=payload)
            print("\n" + "=" * 70)
            print(f"[{label}] HTTP {st}")
            print(f"PROMPT: {prompt}")
            if st == 200:
                session_id = body["session_id"]
                tools = [(t["name"], t["ok"]) for t in body.get("tools_used", [])]
                print(f"TOOLS USED: {tools}")
                print(f"RESPONSE:\n{body['response']}")
            else:
                print(f"ERROR BODY: {body}")


if __name__ == "__main__":
    main()
