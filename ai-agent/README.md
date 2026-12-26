# Kenya School Finder - AI Agent

FastAPI service powered by **Qwen3 via Ollama**, grounded in verified data from the Kenya School Finder REST API. It replaces the initial echo-only scaffold with tool-calling search, school comparison, pathway/track/combination lookup, multi-turn conversation memory, and strict anti-hallucination guardrails.

## Architecture

```mermaid
flowchart LR
    Client["Client / Frontend / curl"] --> API["ai-agent/main.py (FastAPI)"]
    API --> Memory["memory.py (Session Store)"]
    API --> Agent["agent.py (SchoolFinderAgent)"]
    Agent --> Ollama["ollama_client.py -> Ollama (/api/chat)"]
    Agent --> Tools["tools.py (12 Verified Tools)"]
    Tools --> SchoolClient["api_client.py -> SCHOOL_API_URL"]
    SchoolClient --> Backend["backend/Main.py (schools.db)"]
```

- **Zero extra runtime dependencies**: uses Python's standard library (`urllib.request`, `asyncio.to_thread`) for both Ollama and School API HTTP calls. Only `fastapi`, `uvicorn`, `pydantic`, and `python-dotenv` are required.
- **Strict grounding**: Qwen3 is instructed to retrieve data via tools before answering factual questions, ask clarifying questions for vague requests, surface ambiguous school matches, and explicitly state when data (such as school fees, cutoffs, sub-counties, or unseeded careers) is unavailable.
- School-search tool results are alphabetized and omit heuristic recommendation scores and aggregate stats. Answers should lead with verified names, available locations and matching subject combinations.
- **Qwen3 compatibility**: Supports `think` mode toggle (`OLLAMA_THINK=false` by default for fast tool calling), automatically retries without `think` on older Ollama versions, strips `<think>...</think>` blocks, and handles both structured `tool_calls` and XML `<tool_call>` fallback.

## Requirements

- Python 3.10+ (tested on Python 3.15.3)
- [Ollama](https://ollama.com/) running locally with a Qwen3 model pulled:
  ```bash
  ollama pull qwen3:8b
  ```
- Reachable Kenya School Finder backend API (`SCHOOL_API_URL`).

## Installation

```bash
cd ai-agent
pip install -r requirements.txt
```

## Configuration

Copy `.env.example` to `.env` (or export environment variables directly):

```bash
cp .env.example .env
```

| Variable | Default | Description |
|---|---|---|
| `SCHOOL_API_URL` | Remote API in code fallback; local `.env.example` uses `http://127.0.0.1:8000` | Base URL of the Kenya School Finder API. Production must set a private or otherwise routable backend URL. |
| `OLLAMA_URL` | `http://localhost:11434` | Base URL of the Ollama server. |
| `OLLAMA_MODEL` | `qwen3:8b` | Ollama model name. |
| `SCHOOL_API_TIMEOUT` | `20` | HTTP timeout (seconds) for School API calls. |
| `OLLAMA_TIMEOUT` | `120` | HTTP timeout (seconds) for Ollama calls. |
| `OLLAMA_THINK` | `false` | Enables Qwen3 thinking mode when `true`. |
| `OLLAMA_TEMPERATURE` | `0.2` | Sampling temperature passed to Ollama. |
| `MAX_TOOL_ITERATIONS` | `6` | Safety cap on tool-calling loop iterations per turn. |
| `MAX_HISTORY_MESSAGES` | `20` | Max stored messages retained per session. |
| `MAX_SESSION_COUNT` | `200` | Max active in-memory sessions (LRU eviction). |
| `CORS_ORIGINS` | Vercel + localhost origins | Comma-separated allowed CORS origins. |
| `LAN_FRONTEND_ORIGIN` | Empty | Optional exact local network frontend origin, such as `http://192.168.x.x:8080`; no LAN address is baked into production code. |

## Running the Service

```bash
cd ai-agent
uvicorn main:app --host 0.0.0.0 --port 8001 --reload
```

Interactive OpenAPI docs are available at `http://127.0.0.1:8001/docs`.

## Endpoints

### `GET /health`
Returns service health, model name, and active session count without returning configured internal service URLs. Pass `?check_dependencies=true` to actively probe Ollama (`/api/tags`, verifying `OLLAMA_MODEL` is installed) and `SCHOOL_API_URL` (`/statistics`). The response includes only dependency reachability and model availability; detailed URL/error diagnostics stay in server logs. Returns `status: "degraded"` if a dependency is unreachable or the model is missing.

### `GET /tools`
Lists all registered AI tool names and descriptions.

### `POST /chat`
Send a message to the AI agent. The first request omits `session_id`; the response includes a generated `session_id` and a private `session_token`. Keep the token in client-side memory and send it as the `X-Session-Token` header with later requests. Requests that continue an existing session must provide both the ID and token.

Request body:
```json
{
  "message": "Find C1 boys boarding schools in Nairobi offering STEM"
}
```

Response body:
```json
{
  "session_id": "generated-uuid",
  "session_token": "one-time-returned-capability",
  "input": "Find C1 boys boarding schools in Nairobi offering STEM",
  "response": "...",
  "model": "qwen3:8b",
  "tools_used": [
    {
      "name": "search_schools",
      "arguments": { "county": "NAIROBI", "cluster": "C1", "gender": "BOYS", "accommodation": "BOARDING", "pathway": "STEM" },
      "ok": true,
      "error": null
    }
  ]
}
```

For a follow-up, include the returned `session_id` in the JSON body and send `X-Session-Token: <session_token>` as an HTTP header. The token is returned only when the session is created; if it is lost, start a new session.

Error status codes:
- `400`: Empty or whitespace-only message.
- `502`: Upstream Ollama error (HTTP 500 or malformed response).
- `503`: Ollama unreachable or configured model not pulled.
- `504`: Ollama request timed out.

### `GET /conversations/{session_id}`
Returns stored conversation history when the `X-Session-Token` header matches the session (`404` for a missing session or invalid token).

### `DELETE /conversations/{session_id}`
Deletes a conversation session when the `X-Session-Token` header matches the session (`404` for a missing session or invalid token).

Session tokens are stored only as SHA-256 hashes in the in-memory store. A restart or LRU eviction removes the session and its token. This capability protects session operations from access by ID alone; it does not provide user accounts or durable ownership across service restarts.

## Available Tools

| Tool | Purpose |
|---|---|
| `search_schools` | Search/filter schools by name, county, sub-county, cluster, gender, accommodation, category, pathway, track, combination code, or subjects. Handles county spelling variants (`HOMA BAY`/`HOMABAY`, `MURANG'A`/`MURANGA`). |
| `get_school_details` | Retrieve full details and combinations for a school by ID or name (returns candidate list if name is ambiguous). |
| `get_schools_by_combination` | List schools offering a combination code (falls back to `/search` if an older API deployment returns 404). |
| `get_counties_and_regions` | List available counties and regions. |
| `get_sub_counties` | List sub-counties for a county (transparently reports when unpopulated). |
| `get_filter_options` | Fetch clusters, genders, accommodations, institution types, and categories. |
| `get_pathways` | List senior school pathways. |
| `get_tracks` | List tracks globally or for a specific pathway. |
| `get_subject_combinations` | Search combinations by track, code, or subject keyword. |
| `get_careers` | Search/list careers (transparently reports if the `careers` table is empty). |
| `compare_schools` | Compare 2-5 schools side-by-side (metadata, pathway counts, shared and unique combinations). |
| `get_statistics` | Return overall database counts. |

## Known Data Limitations (observed in `backend/schools.db`)

- **No school fees, cutoffs, exam rankings, or contact details** exist in the database.
- `region`, `sub_county`, `knec_code`, `institution_type`, and `disability_type` are currently `NULL` across all 9,211 rows in `schools.db` (note: `backend/all-schools.json` contains richer metadata if imported later).
- `careers` and `career_skills` tables currently have `0` rows (`backend/seed_careers.py` exists to populate them when ready).
- Raw county values include spelling duplicates (`HOMA BAY`/`HOMABAY`, `MURANG'A`/`MURANGA`), and some category/accommodation values contain trailing spaces or typos (`'BOARDING '`, `'REGULAR '`, `'INTERGRATED'`).

## Testing

Run the automated `unittest` suite (reads directly from `backend/schools.db` via an in-process read-only HTTP server—no fabricated school records and no extra test packages needed):

```bash
python -m unittest discover -s ai-agent/tests -p "test_*.py" -v
```

Run the optional live integration check against your local Ollama (`qwen3:8b`) instance:

```bash
python ai-agent/tests/live_ollama_check.py
```
