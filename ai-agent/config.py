import os

SCHOOL_API_URL = os.environ.get("SCHOOL_API_URL", "https://kenya-school-finder-api1.onrender.com")
OLLAMA_URL = os.environ.get("OLLAMA_URL", "http://localhost:11434")
OLLAMA_MODEL = os.environ.get("OLLAMA_MODEL", "qwen3:8b")