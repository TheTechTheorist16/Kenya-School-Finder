# Kenya School Finder

Kenya School Finder helps learners and families explore Kenyan senior-school pathways, subject combinations, and schools using records served by the existing FastAPI API.

## Architecture

- `frontend/`: React 19, TypeScript, Vite and TanStack Start. Browser school-data requests use a same-origin read-only proxy. The AI Guide calls the AI agent directly.
- `backend/`: FastAPI and SQLAlchemy. `schools.db` is the source for schools, tracks, pathways and combinations.
- `ai-agent/`: FastAPI agent that calls a configurable Ollama-compatible inference endpoint and uses the main backend tools.
- Supabase: frontend account authentication and profiles. The school database is separate from Supabase.

## Local setup

Use separate PowerShell windows from the project root. Python environments and Bun dependencies are already represented in the project; install them from each service's requirements or lockfile only when setting up a new machine.

1. Main backend (local only; the AI agent reaches it over loopback):

   ```powershell
   Set-Location .\backend
   .\.venv\Scripts\Activate.ps1
   uvicorn Main:app --host 127.0.0.1 --port 8000 --reload
   ```

2. Ollama (required by the agent): start the local Ollama service and ensure the configured model is available.

3. AI agent (LAN clients can reach port 8001):

   ```powershell
   Set-Location .\ai-agent
   .\.venv\Scripts\Activate.ps1
   uvicorn main:app --host 0.0.0.0 --port 8001 --reload
   ```

4. Frontend (the browser calls the same-origin AI proxy; no AI URL is placed in the bundle):

   ```powershell
   Set-Location .\frontend
   bun run dev -- --host 0.0.0.0 --port 8080
   ```

The agent defaults to `SCHOOL_API_URL=http://127.0.0.1:8000` when its local `.env` sets that value. `LAN_FRONTEND_ORIGIN` is optional; set it to the exact frontend origin used on your Wi-Fi. Copy `.env.example` files only when a local `.env` does not already exist, so personal values are not overwritten.

## Configuration

- `frontend/.env.example`: browser-visible Supabase URL and publishable key plus server-only proxy configuration. Never put service-role keys or internal service URLs in `VITE_*` variables.
- `ai-agent/.env.example`: school API URL, inference URL/model, timeouts, tool limits, and CORS origins. Production must set service URLs reachable from the deployed services; local loopback URLs are for local development only.
- `backend/.env.example`: database URL. SQLite production deployments need a persistent mounted volume and a path to the database file on that volume.

## Checks

```powershell
Set-Location .\frontend
bunx tsc --noEmit
bun run build
bun run lint

Set-Location ..\ai-agent
.\.venv\Scripts\python.exe -m unittest discover -s tests -p 'test_*.py' -v

Set-Location ..\backend
.\.venv\Scripts\python.exe -m unittest discover -s tests -p 'test_*.py' -v
.\.venv\Scripts\python.exe -m py_compile Main.py database.py models.py
```

The full AI suite uses local HTTP sockets for its mock services. If run in a restricted environment that blocks Windows asyncio socket-pair setup, run it in a normal local terminal; the isolated school-search unit tests do not require network access.

## Deployment shape

Build and host the TanStack Start frontend on a platform that supports its configured Nitro output. Deploy the main FastAPI service and AI agent as private ASGI services on the same private network. Give the frontend public HTTPS endpoints for its app and AI service; configure the server-side school-data proxy with the backend's private service URL. Keep the Ollama-compatible inference service private and reachable from the AI agent. Do not expose the database file or inference endpoint publicly.

For a hosted deployment, set the server-only `AI_AGENT_BASE_URL` to the AI agent's private service URL and `KSF_API_BASE_URL` to a backend address reachable by frontend SSR/proxy. The browser calls `/api/ai` on its own origin; it must not receive internal AI service URLs. Set `APP_ENV=production`, `SCHOOL_API_URL` and `OLLAMA_URL` to non-loopback service URLs, and point `DATABASE_URL` to persistent storage. Apply Supabase migrations before enabling account features. Back up `schools.db` independently. The frontend's configured Nitro target currently emits Cloudflare worker output; use a compatible host or explicitly configure another Nitro preset.

## Current limitations

- The AI agent uses in-memory conversations and has no durable per-user identity. Its session token protects session continuation but does not provide account-level entitlements or abuse-resistant quotas.
- AI request usage, periods, failures and token estimates are not currently tracked. A future quota system must verify a user identity server-side before assigning Free or Premium limits; a frontend premium flag is never sufficient.
- The AI chat API has request-size and session-token checks but no rate limiter. Put it behind an ingress or gateway rate limit before exposing it broadly.
- Premium UI is a preview only. There is no payment flow or server-side premium entitlement service. A migration removes client permission to edit premium fields; trusted server administration remains to be built.
- School fields such as fees, placement results, learner-level outcomes and many sub-counties are not in the school database. The AI and UI should report those gaps instead of filling them.
- There is no frontend automated test runner configured. TypeScript, lint and production build are the current frontend checks.
- Current lint baseline reports broad Prettier CRLF errors across existing frontend files; normalizing the entire Lovable codebase is separate cleanup.
