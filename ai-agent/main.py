
import logging
import re
from typing import Optional

from fastapi import FastAPI, Header, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from agent import SchoolFinderAgent
from api_client import SchoolAPIClient
from cloudflare_client import (
    CloudflareAuthenticationError,
    CloudflareClient,
    CloudflareError,
    CloudflareTimeoutError,
    CloudflareUnavailableError,
)
from config import (
    CLOUDFLARE_ACCOUNT_ID,
    CLOUDFLARE_API_TOKEN,
    CLOUDFLARE_MODEL,
    CLOUDFLARE_TEMPERATURE,
    CLOUDFLARE_TIMEOUT,
    CORS_ORIGINS,
    MAX_HISTORY_MESSAGES,
    MAX_SESSION_COUNT,
    MAX_TOOL_ITERATIONS,
    SCHOOL_API_TIMEOUT,
    SCHOOL_API_URL,
)
from memory import ConversationStore
from tools import list_tool_metadata


_SESSION_ID_RE = re.compile(r"^[A-Za-z0-9_-]{1,128}$")
logger = logging.getLogger(__name__)


def _validate_session_id(session_id: str) -> str:
    cleaned = session_id.strip()

    if not _SESSION_ID_RE.match(cleaned):
        raise HTTPException(
            status_code=400,
            detail=(
                "Invalid session_id format. Use 1-128 alphanumeric, "
                "'-' or '_' characters."
            ),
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
    cloudflare_client: Optional[CloudflareClient] = None,
    memory: Optional[ConversationStore] = None,
    max_tool_iterations: int = MAX_TOOL_ITERATIONS,
) -> FastAPI:
    """Create the FastAPI app with optional dependency overrides."""

    app = FastAPI(
        title="Kenya School Finder - AI Agent API",
        version="1.0.0",
        description=(
            "Cloudflare Workers AI agent grounded in the "
            "Kenya School Finder REST API."
        ),
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=CORS_ORIGINS,
        allow_credentials=False,
        allow_methods=["GET", "POST", "DELETE"],
        allow_headers=["Content-Type", "X-Session-Token"],
    )

    # School database API client.
    _school_client = school_client or SchoolAPIClient(
        base_url=SCHOOL_API_URL,
        timeout=SCHOOL_API_TIMEOUT,
    )

    # Cloudflare Workers AI client.
    _cloudflare_client = cloudflare_client or CloudflareClient(
        account_id=CLOUDFLARE_ACCOUNT_ID,
        api_token=CLOUDFLARE_API_TOKEN,
        model=CLOUDFLARE_MODEL,
        timeout=CLOUDFLARE_TIMEOUT,
        temperature=CLOUDFLARE_TEMPERATURE,
    )

    # Conversation memory.
    _memory = memory or ConversationStore(
        max_sessions=MAX_SESSION_COUNT,
        max_messages=MAX_HISTORY_MESSAGES,
    )

    # AI agent.
    _agent = SchoolFinderAgent(
        cloudflare_client=_cloudflare_client,
        school_client=_school_client,
        memory=_memory,
        max_tool_iterations=max_tool_iterations,
    )

    app.state.school_client = _school_client
    app.state.cloudflare_client = _cloudflare_client
    app.state.memory = _memory
    app.state.agent = _agent

    @app.get("/health")
    async def health_check(
        check_dependencies: bool = Query(
            default=False,
            description=(
                "When true, actively probes Cloudflare Workers AI "
                "and the School API."
            ),
        ),
    ):
        payload = {
            "status": "healthy",
            "model": _cloudflare_client.model,
            "active_sessions": _memory.list_session_count(),
        }

        if check_dependencies:
            cloudflare_status = (
                await _cloudflare_client.health_check()
            )

            school_api_status = (
                await _school_client.health_check()
            )

            cloudflare_reachable = bool(
                cloudflare_status.get("reachable")
            )

            model_available = bool(
                cloudflare_status.get("model_available")
            )

            school_api_reachable = bool(
                school_api_status.get("reachable")
            )

            healthy = (
                cloudflare_reachable
                and model_available
                and school_api_reachable
            )

            payload["dependencies"] = {
                "cloudflare": {
                    "reachable": cloudflare_reachable,
                    "model_available": model_available,
                    "model": cloudflare_status.get(
                        "model",
                        _cloudflare_client.model,
                    ),
                    "error": cloudflare_status.get("error"),
                },
                "school_api": {
                    "reachable": school_api_reachable,
                },
            }

            if not healthy:
                payload["status"] = "degraded"

                logger.warning(
                    (
                        "AI health check detected an unavailable "
                        "dependency: cloudflare=%s school_api=%s"
                    ),
                    cloudflare_status,
                    school_api_status,
                )

        return payload

    @app.get("/tools")
    async def list_tools():
        return {
            "tools": list_tool_metadata(),
        }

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
            validated_session_id = _validate_session_id(
                request.session_id
            )

            if not _memory.authorizes(
                validated_session_id,
                x_session_token,
            ):
                raise HTTPException(
                    status_code=404,
                    detail="Conversation session not found",
                )

        else:
            validated_session_id, new_session_token = (
                _memory.create_session()
            )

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

        except CloudflareAuthenticationError as exc:
            logger.error(
                "Cloudflare authentication failed: %s",
                exc.message,
            )

            raise HTTPException(
                status_code=503,
                detail="AI service authentication failed. Please try again later.",
            ) from exc

        except CloudflareTimeoutError as exc:
            logger.warning(
                "Cloudflare request timed out: %s",
                exc.message,
            )

            raise HTTPException(
                status_code=504,
                detail="The AI service took too long to respond. Please try again.",
            ) from exc

        except CloudflareUnavailableError as exc:
            logger.error(
                "Cloudflare service unavailable: %s",
                exc.message,
            )

            raise HTTPException(
                status_code=503,
                detail="The AI service is temporarily unavailable. Please try again shortly.",
            ) from exc

        except CloudflareError as exc:
            logger.error(
                "Cloudflare AI request failed: %s",
                exc.message,
            )

            raise HTTPException(
                status_code=502,
                detail="The AI service could not complete your request.",
            ) from exc

        except Exception:
            logger.exception(
                "Unexpected error while processing chat request."
            )

            raise HTTPException(
                status_code=500,
                detail="An unexpected error occurred while processing your request.",
            )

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
            raise HTTPException(
                status_code=404,
                detail="Conversation session not found",
            )

        session = _memory.get_session(sid)

        if not session:
            raise HTTPException(
                status_code=404,
                detail="Conversation session not found",
            )

        return session

    @app.delete("/conversations/{session_id}")
    async def delete_conversation(
        session_id: str,
        x_session_token: Optional[str] = Header(default=None),
    ):
        sid = _validate_session_id(session_id)

        if not _memory.authorizes(sid, x_session_token):
            raise HTTPException(
                status_code=404,
                detail="Conversation session not found",
            )

        deleted = _memory.delete_session(sid)

        if not deleted:
            raise HTTPException(
                status_code=404,
                detail="Conversation session not found",
            )

        return {
            "status": "deleted",
            "session_id": sid,
        }

    return app


app = create_app()
