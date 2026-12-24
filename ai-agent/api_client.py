import asyncio
import json
import socket
import urllib.error
import urllib.parse
import urllib.request
from typing import Any, Optional


class SchoolAPIError(Exception):
    """Base error for Kenya School Finder API client failures."""

    def __init__(self, message: str, status_code: Optional[int] = None):
        super().__init__(message)
        self.message = message
        self.status_code = status_code


class SchoolAPINotFoundError(SchoolAPIError):
    """Raised when the requested resource does not exist (HTTP 404)."""


class SchoolAPITimeoutError(SchoolAPIError):
    """Raised when the School API request times out."""


class SchoolAPIUnavailableError(SchoolAPIError):
    """Raised when the School API cannot be reached."""


class SchoolAPIServerError(SchoolAPIError):
    """Raised when the School API returns a 5xx or unexpected non-2xx status."""


class SchoolAPIClient:
    """Async HTTP client for the Kenya School Finder REST API using stdlib urllib."""

    def __init__(self, base_url: str, timeout: float = 20.0):
        cleaned = base_url.strip().rstrip("/")
        parsed = urllib.parse.urlparse(cleaned)
        if parsed.scheme not in {"http", "https"} or not parsed.netloc:
            raise ValueError(f"SCHOOL_API_URL must be a valid http(s) URL, got: {base_url!r}")
        self.base_url = cleaned
        self.timeout = timeout

    def _build_url(self, path: str, params: Optional[dict[str, Any]] = None) -> str:
        clean_path = path if path.startswith("/") else f"/{path}"
        url = f"{self.base_url}{clean_path}"
        if params:
            filtered: dict[str, Any] = {}
            for key, value in params.items():
                if value is None:
                    continue
                if isinstance(value, str) and not value.strip():
                    continue
                if isinstance(value, (list, tuple)):
                    cleaned_list = [
                        item.strip() if isinstance(item, str) else item
                        for item in value
                        if item is not None and (not isinstance(item, str) or item.strip())
                    ]
                    if cleaned_list:
                        filtered[key] = cleaned_list
                else:
                    filtered[key] = value.strip() if isinstance(value, str) else value
            if filtered:
                query = urllib.parse.urlencode(filtered, doseq=True)
                url = f"{url}?{query}"
        return url

    def _request_sync(
        self,
        method: str,
        path: str,
        params: Optional[dict[str, Any]] = None,
        payload: Optional[dict[str, Any]] = None,
    ) -> Any:
        url = self._build_url(path, params=params)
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
                    return None
                try:
                    return json.loads(raw_body)
                except json.JSONDecodeError as exc:
                    raise SchoolAPIError(
                        f"School API returned invalid JSON for {path}: {exc}",
                        status_code=response.status,
                    ) from exc

        except urllib.error.HTTPError as exc:
            detail = self._extract_error_detail(exc)
            if exc.code == 404:
                raise SchoolAPINotFoundError(
                    detail or f"Resource not found at {path}",
                    status_code=404,
                ) from exc
            if exc.code >= 500:
                raise SchoolAPIServerError(
                    f"School API server error ({exc.code}) for {path}: {detail or exc.reason}",
                    status_code=exc.code,
                ) from exc
            raise SchoolAPIError(
                f"School API request failed ({exc.code}) for {path}: {detail or exc.reason}",
                status_code=exc.code,
            ) from exc

        except (TimeoutError, socket.timeout) as exc:
            raise SchoolAPITimeoutError(
                f"School API request timed out after {self.timeout}s for {path}"
            ) from exc

        except urllib.error.URLError as exc:
            reason = exc.reason
            if isinstance(reason, (TimeoutError, socket.timeout)):
                raise SchoolAPITimeoutError(
                    f"School API request timed out after {self.timeout}s for {path}"
                ) from exc
            raise SchoolAPIUnavailableError(
                f"Could not reach School API at {self.base_url}: {reason}"
            ) from exc

    @staticmethod
    def _extract_error_detail(exc: urllib.error.HTTPError) -> str:
        try:
            body = exc.read().decode("utf-8", errors="replace")
            if not body:
                return ""
            parsed = json.loads(body)
            if isinstance(parsed, dict) and "detail" in parsed:
                return str(parsed["detail"])
            return body[:300]
        except Exception:
            return ""
        finally:
            try:
                exc.close()
            except Exception:
                pass

    async def get(self, path: str, params: Optional[dict[str, Any]] = None) -> Any:
        return await asyncio.to_thread(self._request_sync, "GET", path, params, None)

    async def post(self, path: str, payload: dict[str, Any]) -> Any:
        return await asyncio.to_thread(self._request_sync, "POST", path, None, payload)

    async def health_check(self) -> dict[str, Any]:
        try:
            stats = await self.get("/statistics")
            return {
                "reachable": True,
                "url": self.base_url,
                "statistics": stats if isinstance(stats, dict) else None,
            }
        except SchoolAPIError as exc:
            return {
                "reachable": False,
                "url": self.base_url,
                "error": exc.message,
                "status_code": exc.status_code,
            }
