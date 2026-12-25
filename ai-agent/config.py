import os
from pathlib import Path
from urllib.parse import urlparse

from dotenv import load_dotenv

# Load .env from ai-agent directory (or cwd) without overriding real env vars.
_ENV_FILE = Path(__file__).resolve().parent / ".env"
load_dotenv(_ENV_FILE)
load_dotenv()


def _parse_bool(value: str, default: bool = False) -> bool:
    if value is None:
        return default
    return value.strip().lower() in {"1", "true", "yes", "on"}


def _parse_float(value: str, default: float) -> float:
    try:
        return float(value)
    except (TypeError, ValueError):
        return default


def _parse_int(value: str, default: int) -> int:
    try:
        return int(value)
    except (TypeError, ValueError):
        return default


# Core required configuration variables (preserved from original scaffold).
SCHOOL_API_URL = os.environ.get(
    "SCHOOL_API_URL",
    "https://kenya-school-finder-api1.onrender.com",
).strip().rstrip("/")

OLLAMA_URL = os.environ.get(
    "OLLAMA_URL",
    "http://localhost:11434",
).strip().rstrip("/")

OLLAMA_MODEL = os.environ.get(
    "OLLAMA_MODEL",
    "qwen3:8b",
).strip()
APP_ENV = os.environ.get("APP_ENV", "development").strip().lower()

if APP_ENV == "production":
    missing = [
        name
        for name in ("SCHOOL_API_URL", "OLLAMA_URL")
        if not os.environ.get(name, "").strip()
    ]
    if missing:
        raise ValueError(f"Production requires explicit service URL(s): {', '.join(missing)}")
    for name, url in (("SCHOOL_API_URL", SCHOOL_API_URL), ("OLLAMA_URL", OLLAMA_URL)):
        if urlparse(url).hostname in {"localhost", "127.0.0.1", "::1"}:
            raise ValueError(f"Production {name} must not point to loopback.")

# Optional operational tuning.
SCHOOL_API_TIMEOUT = _parse_float(os.environ.get("SCHOOL_API_TIMEOUT"), 20.0)
OLLAMA_TIMEOUT = _parse_float(os.environ.get("OLLAMA_TIMEOUT"), 120.0)
OLLAMA_THINK = _parse_bool(os.environ.get("OLLAMA_THINK"), default=False)
OLLAMA_TEMPERATURE = _parse_float(os.environ.get("OLLAMA_TEMPERATURE"), 0.2)

MAX_TOOL_ITERATIONS = max(1, _parse_int(os.environ.get("MAX_TOOL_ITERATIONS"), 6))
MAX_HISTORY_MESSAGES = max(2, _parse_int(os.environ.get("MAX_HISTORY_MESSAGES"), 20))
MAX_SESSION_COUNT = max(10, _parse_int(os.environ.get("MAX_SESSION_COUNT"), 200))

_DEFAULT_CORS = ",".join([
    "https://kenya-school-finder.vercel.app",
    "http://localhost:8080",
    "http://localhost:5173",
    "http://localhost:5500",
    "http://127.0.0.1:5500",
    "http://localhost:3000",
])
CORS_ORIGINS = [
    origin.strip()
    for origin in os.environ.get("CORS_ORIGINS", _DEFAULT_CORS).split(",")
    if origin.strip()
]
if "http://localhost:8080" not in CORS_ORIGINS:
    CORS_ORIGINS.append("http://localhost:8080")
LAN_FRONTEND_ORIGIN = os.environ.get("LAN_FRONTEND_ORIGIN", "").strip()
if LAN_FRONTEND_ORIGIN and LAN_FRONTEND_ORIGIN not in CORS_ORIGINS:
    CORS_ORIGINS.append(LAN_FRONTEND_ORIGIN)
if APP_ENV == "production" and "*" in CORS_ORIGINS:
    raise ValueError("Production CORS_ORIGINS must use explicit origins, not a wildcard.")
