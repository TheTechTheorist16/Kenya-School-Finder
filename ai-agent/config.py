from __future__ import annotations

import os
from pathlib import Path
from urllib.parse import urlparse


def _load_env_file() -> None:
    """Load .env without overriding environment variables already set."""
    candidates = [
        Path(__file__).resolve().parent / ".env",
        Path.cwd() / ".env",
    ]

    for env_path in candidates:
        if not env_path.is_file():
            continue

        try:
            for raw_line in env_path.read_text(encoding="utf-8").splitlines():
                line = raw_line.strip()

                if not line or line.startswith("#") or "=" not in line:
                    continue

                key, value = line.split("=", 1)
                key = key.strip()
                value = value.strip().strip('"').strip("'")

                if key and key not in os.environ:
                    os.environ[key] = value
        except OSError:
            pass


_load_env_file()


def _get_int(name: str, default: int, minimum: int = 1) -> int:
    raw = os.getenv(name, str(default)).strip()

    try:
        value = int(raw)
    except ValueError as exc:
        raise ValueError(f"{name} must be an integer.") from exc

    if value < minimum:
        raise ValueError(f"{name} must be at least {minimum}.")

    return value


def _get_float(name: str, default: float, minimum: float = 0.0) -> float:
    raw = os.getenv(name, str(default)).strip()

    try:
        value = float(raw)
    except ValueError as exc:
        raise ValueError(f"{name} must be a number.") from exc

    if value < minimum:
        raise ValueError(f"{name} must be at least {minimum}.")

    return value


APP_ENV = os.getenv("APP_ENV", "development").strip().lower()
IS_PRODUCTION = APP_ENV == "production"

SCHOOL_API_URL = os.getenv(
    "SCHOOL_API_URL",
    "https://kenya-school-finder-api1.onrender.com",
).strip().rstrip("/")

SCHOOL_API_TIMEOUT = _get_float("SCHOOL_API_TIMEOUT", 30.0, 1.0)

CLOUDFLARE_ACCOUNT_ID = os.getenv(
    "CLOUDFLARE_ACCOUNT_ID", ""
).strip()

CLOUDFLARE_API_TOKEN = os.getenv(
    "CLOUDFLARE_API_TOKEN", ""
).strip()

CLOUDFLARE_MODEL = os.getenv(
    "CLOUDFLARE_MODEL",
    "@cf/google/gemma-4-26b-a4b-it",
).strip()

CLOUDFLARE_TIMEOUT = _get_float("CLOUDFLARE_TIMEOUT", 90.0, 1.0)
CLOUDFLARE_TEMPERATURE = _get_float(
    "CLOUDFLARE_TEMPERATURE", 0.2, 0.0
)

MAX_TOOL_ITERATIONS = _get_int("MAX_TOOL_ITERATIONS", 6)
MAX_HISTORY_MESSAGES = _get_int("MAX_HISTORY_MESSAGES", 20)
MAX_SESSION_COUNT = _get_int("MAX_SESSION_COUNT", 1000)

_default_cors = [
    "https://eduschool-finder.lovable.app",
    "http://localhost:8080",
    "http://127.0.0.1:8080",
]

CORS_ORIGINS = [
    origin.strip().rstrip("/")
    for origin in os.getenv(
        "CORS_ORIGINS", ",".join(_default_cors)
    ).split(",")
    if origin.strip()
]

LAN_FRONTEND_ORIGIN = os.getenv(
    "LAN_FRONTEND_ORIGIN", ""
).strip().rstrip("/")

if LAN_FRONTEND_ORIGIN and LAN_FRONTEND_ORIGIN not in CORS_ORIGINS:
    CORS_ORIGINS.append(LAN_FRONTEND_ORIGIN)


def _validate_url(name: str, value: str) -> None:
    parsed = urlparse(value)

    if parsed.scheme not in {"http", "https"} or not parsed.netloc:
        raise ValueError(f"{name} must be a valid HTTP or HTTPS URL.")

    if IS_PRODUCTION and parsed.hostname in {
        "localhost",
        "127.0.0.1",
        "0.0.0.0",
    }:
        raise ValueError(f"{name} cannot use a loopback address in production.")


def validate_config() -> None:
    _validate_url("SCHOOL_API_URL", SCHOOL_API_URL)

    if not CLOUDFLARE_ACCOUNT_ID:
        raise ValueError("CLOUDFLARE_ACCOUNT_ID is required.")

    if not CLOUDFLARE_API_TOKEN:
        raise ValueError("CLOUDFLARE_API_TOKEN is required.")

    if not CLOUDFLARE_MODEL:
        raise ValueError("CLOUDFLARE_MODEL is required.")

    if IS_PRODUCTION and not CORS_ORIGINS:
        raise ValueError("At least one CORS origin is required in production.")


if IS_PRODUCTION:
    validate_config()