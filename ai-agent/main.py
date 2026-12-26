import logging
import re
from typing import Optional

from fastapi import FastAPI, Header, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from agent import SchoolFinderAgent
from api_client import SchoolAPIClient
from config import (
    CORS_ORIGINS,
    MAX_HISTORY_MESSAGES,
    MAX_SESSION_COUNT,
    MAX_TOOL_ITERATIONS,
    OLLAMA_MODEL,
    OLLAMA_TEMPERATURE,
    OLLAMA_THINK,
    OLLAMA_TIMEOUT,
    OLLAMA_URL,
    SCHOOL_API_TIMEOUT,
    SCHOOL_API_URL,
)
from memory import ConversationStore
from ollama_client import (
    OllamaClient,
    OllamaError,
    OllamaModelNotFoundError,
    OllamaTimeoutError,
    OllamaUnavailableError,
)
from tools import list_tool_metadata


_SESSION_ID_RE = re.compile(r"^[A-Za-z0-9_-]{1,128}$")
logger = logging.getLogger(__name__)


def _validate_session_id(session_id: str) -> str:
    cleaned = session_id.strip()
    if not _SESSION_ID_RE.match(cleaned):
        raise HTTPException(
            status_code=400,
            detail="Invalid session_id format. Use 1-128 alphanumeric, '-' or '_' characters.",
        )
    return cleaned


class ChatRequest(BaseModel):
    message: str = Field(
        ...,
        max_length=4000,
        description="User message to the school-finding assistant.",
    )
    session_id: Optional[str] = Field(
        default=None,
        max_length=128,
        description="Optional conversation session ID for multi-turn context.",
    )


def create_app(
    *,
    school_client: Optional[SchoolAPIClient] = None,
    ollama_client: Optional[OllamaClient] = None,
    memory: Optional[ConversationStore] = None,
    max_tool_iterations: int = MAX_TOOL_ITERATIONS,
) -> FastAPI:
    """Create the FastAPI app (accepts dependency overrides for testing)."""
    app = FastAPI(
        title="Kenya School Finder - AI Agent API",
        version="1.0.0",
        description="Qwen3 + Ollama AI agent grounded in the Kenya School Finder REST API.",
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=CORS_ORIGINS,
        allow_credentials=False,
        allow_methods=["GET", "POST", "DELETE"],
        allow_headers=["Content-Type", "X-Session-Token"],
    )

    _school_client = school_client or SchoolAPIClient(
        base_url=SCHOOL_API_URL,
        timeout=SCHOOL_API_TIMEOUT,
    )
    _ollama_client = ollama_client or OllamaClient(
        base_url=OLLAMA_URL,
        model=OLLAMA_MODEL,
        timeout=OLLAMA_TIMEOUT,
        think=OLLAMA_THINK,
        temperature=OLLAMA_TEMPERATURE,
    )
    _memory = memory or ConversationStore(
        max_sessions=MAX_SESSION_COUNT,
        max_messages=MAX_HISTORY_MESSAGES,
    )
    _agent = SchoolFinderAgent(
        ollama_client=_ollama_client,
        school_client=_school_client,
        memory=_memory,
        max_tool_iterations=max_tool_iterations,
    )

    app.state.school_client = _school_client
    app.state.ollama_client = _ollama_client
    app.state.memory = _memory
    app.state.agent = _agent

    @app.get("/health")
    async def health_check(
        check_dependencies: bool = Query(
            default=False,
            description="When true, actively probes Ollama and the School API.",
        ),
    ):
        payload = {
            "status": "healthy",
            "model": _ollama_client.model,
            "active_sessions": _memory.list_session_count(),
        }

        if check_dependencies:
            ollama_status = await _ollama_client.health_check()
            school_api_status = await _school_client.health_check()
            healthy = (
                ollama_status.get("reachable")
                and ollama_status.get("model_available")
                and school_api_status.get("reachable")
            )
            payload["dependencies"] = {
                "ollama": {
                    "reachable": bool(ollama_status.get("reachable")),
                    "model_available": bool(ollama_status.get("model_available")),
                },
                "school_api": {"reachable": bool(school_api_status.get("reachable"))},
            }
            if not healthy:
                payload["status"] = "degraded"
                logger.warning(
                    "AI health check detected an unavailable dependency: ollama=%s school_api=%s",
                    ollama_status,
                    school_api_status,
                )

        return payload

    @app.get("/tools")
    async def list_tools():
        return {"tools": list_tool_metadata()}

    @app.post("/chat")
    async def chat_endpoint(
        request: ChatRequest,
        x_session_token: Optional[str] = Header(default=None),
    ):
        if not request.message or not request.message.strip():
            raise HTTPException(
                status_code=400,
                detail="Message cannot be empty or whitespace only",
            )

        new_session_token = None
        if request.session_id is not None:
            validated_session_id = _validate_session_id(request.session_id)
            if not _memory.authorizes(validated_session_id, x_session_token):
                raise HTTPException(status_code=404, detail="Conversation session not found")
        else:
            validated_session_id, new_session_token = _memory.create_session()

        completed = False
        try:
            result = await _agent.run(
                user_message=request.message.strip(),
                session_id=validated_session_id,
            )
            if new_session_token:
                result["session_token"] = new_session_token
            completed = True
            return result

        except OllamaUnavailableError as exc:
            raise HTTPException(status_code=503, detail=exc.message) from exc
        except OllamaModelNotFoundError as exc:
            raise HTTPException(status_code=503, detail=exc.message) from exc
        except OllamaTimeoutError as exc:
            raise HTTPException(status_code=504, detail=exc.message) from exc
        except OllamaError as exc:
            raise HTTPException(status_code=502, detail=exc.message) from exc
        finally:
            if new_session_token and not completed:
                _memory.delete_session(validated_session_id)

    @app.get("/conversations/{session_id}")
    async def get_conversation(
        session_id: str,
        x_session_token: Optional[str] = Header(default=None),
    ):
        sid = _validate_session_id(session_id)
        if not _memory.authorizes(sid, x_session_token):
            raise HTTPException(status_code=404, detail="Conversation session not found")
        session = _memory.get_session(sid)
        if not session:
            raise HTTPException(status_code=404, detail="Conversation session not found")
        return session

    @app.delete("/conversations/{session_id}")
    async def delete_conversation(
        session_id: str,
        x_session_token: Optional[str] = Header(default=None),
    ):
        sid = _validate_session_id(session_id)
        if not _memory.authorizes(sid, x_session_token):
            raise HTTPException(status_code=404, detail="Conversation session not found")
        deleted = _memory.delete_session(sid)
        if not deleted:
            raise HTTPException(status_code=404, detail="Conversation session not found")
        return {"status": "deleted", "session_id": sid}

    return app


app = create_app()
