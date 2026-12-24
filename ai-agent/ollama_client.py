import asyncio
import json
import re
import socket
import urllib.error
import urllib.parse
import urllib.request
from typing import Any, Optional

_THINK_TAG_RE = re.compile(r"<think>.*?</think>", re.DOTALL | re.IGNORECASE)


def strip_think_tags(text: str) -> str:
    """Remove Qwen3 <think>...</think> reasoning blocks from visible output."""
    if not text:
        return ""
    cleaned = _THINK_TAG_RE.sub("", text)
    # Handle an unclosed trailing <think> tag if generation truncated.
    if "<think>" in cleaned.lower():
        idx = cleaned.lower().find("<think>")
        cleaned = cleaned[:idx]
    return cleaned.strip()


class OllamaError(Exception):
    """Base error for Ollama client failures."""

    def __init__(self, message: str, status_code: Optional[int] = None):
        super().__init__(message)
        self.message = message
        self.status_code = status_code


class OllamaUnavailableError(OllamaError):
    """Raised when Ollama cannot be reached."""


class OllamaTimeoutError(OllamaError):
    """Raised when an Ollama request times out."""


class OllamaModelNotFoundError(OllamaError):
    """Raised when the configured Ollama model is missing/unpulled."""


class OllamaClient:
    """Async client for Ollama's /api/chat and /api/tags endpoints using stdlib urllib."""

    def __init__(
        self,
        base_url: str,
        model: str,
        timeout: float = 120.0,
        think: bool = False,
        temperature: float = 0.2,
    ):
        cleaned = base_url.strip().rstrip("/")
        parsed = urllib.parse.urlparse(cleaned)
        if parsed.scheme not in {"http", "https"} or not parsed.netloc:
            raise ValueError(f"OLLAMA_URL must be a valid http(s) URL, got: {base_url!r}")
        self.base_url = cleaned
        self.model = model.strip()
        self.timeout = timeout
        self.think = think
        self.temperature = temperature

    def _request_sync(
        self,
        method: str,
        path: str,
        payload: Optional[dict[str, Any]] = None,
    ) -> dict[str, Any]:
        url = f"{self.base_url}{path}"
        headers = {
            "Accept": "application/json",
            "User-Agent": "KenyaSchoolFinder-AIAgent/1.0",
        }
        data: Optional[bytes] = None
        if payload is not None:
            data = json.dumps(payload).encode("utf-8")
            headers["Content-Type"] = "application/json"

        request = urllib.request.Request(url, data=data, headers=headers, method=method)

        try:
            with urllib.request.urlopen(request, timeout=self.timeout) as response:
                raw_body = response.read().decode("utf-8", errors="replace")
                if not raw_body.strip():
                    raise OllamaError(
                        f"Ollama returned an empty response for {path}",
                        status_code=response.status,
                    )
                try:
                    parsed = json.loads(raw_body)
                except json.JSONDecodeError as exc:
                    raise OllamaError(
                        f"Ollama returned invalid JSON for {path}: {exc}",
                        status_code=response.status,
                    ) from exc
                if not isinstance(parsed, dict):
                    raise OllamaError(
                        f"Ollama returned unexpected response format for {path}",
                        status_code=response.status,
                    )
                return parsed

        except urllib.error.HTTPError as exc:
            detail = self._extract_error_detail(exc)
            if exc.code == 404 or "not found" in detail.lower() and "model" in detail.lower():
                raise OllamaModelNotFoundError(
                    detail or f"Ollama model '{self.model}' not found. Run: ollama pull {self.model}",
                    status_code=404,
                ) from exc
            raise OllamaError(
                f"Ollama error ({exc.code}) for {path}: {detail or exc.reason}",
                status_code=exc.code,
            ) from exc

        except (TimeoutError, socket.timeout) as exc:
            raise OllamaTimeoutError(
                f"Ollama request timed out after {self.timeout}s for {path}"
            ) from exc

        except urllib.error.URLError as exc:
            reason = exc.reason
            if isinstance(reason, (TimeoutError, socket.timeout)):
                raise OllamaTimeoutError(
                    f"Ollama request timed out after {self.timeout}s for {path}"
                ) from exc
            raise OllamaUnavailableError(
                f"Could not reach Ollama at {self.base_url}: {reason}"
            ) from exc

    @staticmethod
    def _extract_error_detail(exc: urllib.error.HTTPError) -> str:
        try:
            body = exc.read().decode("utf-8", errors="replace")
            if not body:
                return ""
            parsed = json.loads(body)
            if isinstance(parsed, dict) and "error" in parsed:
                return str(parsed["error"])
            return body[:300]
        except Exception:
            return ""
        finally:
            try:
                exc.close()
            except Exception:
                pass

    async def chat(
        self,
        messages: list[dict[str, Any]],
        tools: Optional[list[dict[str, Any]]] = None,
    ) -> dict[str, Any]:
        payload: dict[str, Any] = {
            "model": self.model,
            "messages": messages,
            "stream": False,
            "think": self.think,
            "options": {
                "temperature": self.temperature,
            },
        }
        if tools:
            payload["tools"] = tools

        try:
            response = await asyncio.to_thread(self._request_sync, "POST", "/api/chat", payload)
        except OllamaError as exc:
            # Older Ollama versions may reject the "think" parameter with HTTP 400.
            if exc.status_code == 400 and "think" in exc.message.lower():
                payload.pop("think", None)
                response = await asyncio.to_thread(
                    self._request_sync, "POST", "/api/chat", payload
                )
            else:
                raise

        message = response.get("message")
        if not isinstance(message, dict):
            raise OllamaError("Ollama /api/chat response did not contain a 'message' object")

        return response

    async def health_check(self) -> dict[str, Any]:
        try:
            data = await asyncio.to_thread(self._request_sync, "GET", "/api/tags", None)
            models = data.get("models", [])
            model_names = [
                m.get("name", "")
                for m in models
                if isinstance(m, dict) and m.get("name")
            ]
            # Exact match or default ":latest" match.
            target = self.model
            model_available = any(
                name == target or name == f"{target}:latest"
                for name in model_names
            )
            return {
                "reachable": True,
                "url": self.base_url,
                "model": self.model,
                "model_available": model_available,
                "available_models": model_names,
            }
        except OllamaError as exc:
            return {
                "reachable": False,
                "url": self.base_url,
                "model": self.model,
                "model_available": False,
                "error": exc.message,
                "status_code": exc.status_code,
            }
