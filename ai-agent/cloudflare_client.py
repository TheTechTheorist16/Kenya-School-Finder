from __future__ import annotations

import asyncio
import json
import socket
import urllib.error
import urllib.parse
import urllib.request
from typing import Any


class CloudflareError(Exception):
    """Base exception for Cloudflare Workers AI errors."""


class CloudflareUnavailableError(CloudflareError):
    """Cloudflare could not be reached or returned a service error."""


class CloudflareTimeoutError(CloudflareError):
    """The Cloudflare request timed out."""


class CloudflareAuthenticationError(CloudflareError):
    """The Cloudflare API token or account configuration was rejected."""


class CloudflareClient:
    def __init__(
        self,
        account_id: str,
        api_token: str,
        model: str,
        timeout: float = 90.0,
        temperature: float = 0.2,
    ) -> None:
        if not account_id:
            raise ValueError("Cloudflare account ID is required.")

        if not api_token:
            raise ValueError("Cloudflare API token is required.")

        if not model:
            raise ValueError("Cloudflare model is required.")

        self.account_id = account_id.strip()
        self.api_token = api_token.strip()
        self.model = model.strip()
        self.timeout = float(timeout)
        self.temperature = float(temperature)

        encoded_account_id = urllib.parse.quote(self.account_id, safe="")
        self.base_url = (
            "https://api.cloudflare.com/client/v4/accounts/"
            f"{encoded_account_id}/ai/v1"
        )

    def _request_sync(
        self,
        path: str,
        payload: dict[str, Any],
    ) -> dict[str, Any]:
        url = f"{self.base_url}/{path.lstrip('/')}"

        body = json.dumps(payload).encode("utf-8")

        request = urllib.request.Request(
            url=url,
            data=body,
            headers={
                "Authorization": f"Bearer {self.api_token}",
                "Content-Type": "application/json",
                "Accept": "application/json",
            },
            method="POST",
        )

        try:
            with urllib.request.urlopen(
                request,
                timeout=self.timeout,
            ) as response:
                raw = response.read().decode("utf-8")
                result = json.loads(raw)

        except urllib.error.HTTPError as exc:
            try:
                error_body = exc.read().decode("utf-8", errors="replace")
            except Exception:
                error_body = str(exc)

            if exc.code in (401, 403):
                raise CloudflareAuthenticationError(
                    f"Cloudflare rejected the API credentials: {error_body}"
                ) from exc

            if exc.code == 408 or exc.code == 504:
                raise CloudflareTimeoutError(
                    f"Cloudflare request timed out: {error_body}"
                ) from exc

            raise CloudflareUnavailableError(
                f"Cloudflare returned HTTP {exc.code}: {error_body}"
            ) from exc

        except (TimeoutError, socket.timeout) as exc:
            raise CloudflareTimeoutError(
                "The Cloudflare request timed out."
            ) from exc

        except urllib.error.URLError as exc:
            if isinstance(exc.reason, (TimeoutError, socket.timeout)):
                raise CloudflareTimeoutError(
                    "The Cloudflare request timed out."
                ) from exc

            raise CloudflareUnavailableError(
                f"Could not connect to Cloudflare: {exc.reason}"
            ) from exc

        except json.JSONDecodeError as exc:
            raise CloudflareError(
                "Cloudflare returned invalid JSON."
            ) from exc

        if not isinstance(result, dict):
            raise CloudflareError(
                "Cloudflare returned an unexpected response."
            )

        # Some Cloudflare endpoints wrap their payload in "result".
        # The OpenAI-compatible endpoint normally returns choices directly.
        if "choices" not in result and isinstance(result.get("result"), dict):
            result = result["result"]

        return result

    async def chat(
        self,
        messages: list[dict[str, Any]],
        tools: list[dict[str, Any]] | None = None,
    ) -> dict[str, Any]:
        payload: dict[str, Any] = {
            "model": self.model,
            "messages": messages,
            "temperature": self.temperature,
            "stream": False,
        }

        if tools:
            payload["tools"] = tools
            payload["tool_choice"] = "auto"

        result = await asyncio.to_thread(
            self._request_sync,
            "chat/completions",
            payload,
        )

        choices = result.get("choices")

        if not isinstance(choices, list) or not choices:
            raise CloudflareError(
                f"Cloudflare response did not contain choices: {result}"
            )

        message = choices[0].get("message")

        if not isinstance(message, dict):
            raise CloudflareError(
                "Cloudflare response did not contain a valid assistant message."
            )

        # Return the original OpenAI-compatible structure.
        # Do not discard tool_calls or their IDs.
        return result

    async def health_check(self) -> dict[str, Any]:
        try:
            result = await self.chat(
                messages=[
                    {
                        "role": "user",
                        "content": "Reply with OK.",
                    }
                ]
            )

            choices = result.get("choices", [])
            message = choices[0].get("message", {}) if choices else {}

            return {
                "reachable": True,
                "model_available": True,
                "model": self.model,
                "response_received": bool(message),
            }

        except CloudflareAuthenticationError as exc:
            return {
                "reachable": False,
                "model_available": False,
                "model": self.model,
                "error": str(exc),
            }

        except CloudflareError as exc:
            return {
                "reachable": False,
                "model_available": False,
                "model": self.model,
                "error": str(exc),
            }

        except Exception as exc:
            return {
                "reachable": False,
                "model_available": False,
                "model": self.model,
                "error": str(exc),
            }