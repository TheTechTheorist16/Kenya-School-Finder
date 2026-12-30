# Uploading Kenya School Finder to Namecheap cPanel (Setup Node.js App)

This package is a pre-built **TanStack Start + Nitro (`node-server`)** bundle. All JavaScript dependencies are already bundled inside `.output/server/_libs/`, so you do **not** need to run `npm install` on Namecheap.

## Files Included
- `.output/public/` — Static assets (CSS, JS, favicon, robots.txt)
- `.output/server/` — Node.js SSR server and API proxy routes (`/api/ai/*` and `/api/public/ksf/*`)
- `.output/nitro.json` — Nitro server metadata
- `app.cjs` — CommonJS startup wrapper for cPanel Phusion Passenger
- `package.json` — Minimal runtime manifest (`start: node app.cjs`)
- `.env.example` — Reference list of server-side environment variables

## Step-by-Step Upload Instructions

1. **Create an app folder outside `public_html`**
   - In Namecheap cPanel, open **File Manager**.
   - In your home directory (e.g., `/home/yourusername/`), create a folder such as `kenya-school-finder`.

2. **Upload and extract the zip**
   - Upload `kenya-school-finder-namecheap.zip` into `/home/yourusername/kenya-school-finder`.
   - Right-click the zip → **Extract**.
   - Confirm that `app.cjs`, `package.json`, and `.output/` sit directly inside `/home/yourusername/kenya-school-finder` (not nested inside an extra subfolder).
   - Delete the uploaded `.zip` file after extraction to save disk space.

3. **Configure cPanel "Setup Node.js App"**
   - Go to **cPanel → Software → Setup Node.js App → Create Application**.
   - **Node.js version**: Select **20.x** or **22.x** (latest LTS available on your plan).
   - **Application mode**: `Production`
   - **Application root**: `kenya-school-finder`
   - **Application URL**: Select your domain (e.g., `yourdomain.com`)
   - **Application startup file**: `app.cjs`
   - Click **Create**.

4. **Add Environment Variables**
   In the same **Setup Node.js App** screen, under **Environment variables**, add:
   - `NODE_ENV` = `production`
   - `AI_AGENT_BASE_URL` = `https://kenya-school-finder-1.onrender.com`
   - `KSF_API_BASE_URL` = `https://kenya-school-finder-api1.onrender.com`
   *(Optional if needed server-side: `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`.)*
   Click **Save**, then **Restart** the application.

5. **Verify Live Endpoints**
   - `https://yourdomain.com/` — Home page loads
   - `https://yourdomain.com/search` — Search page loads
   - `https://yourdomain.com/assistant` — AI School Guide loads
   - `https://yourdomain.com/api/public/ksf/statistics` — Proxies school stats JSON
   - `https://yourdomain.com/api/ai/health` — Proxies AI agent health JSON

## Notes
- Your Python FastAPI backend (`Backend/`) and AI agent (`ai-agent/`) continue running on **Render**; this package proxies to them via `KSF_API_BASE_URL` and `AI_AGENT_BASE_URL`.
- You do **not** need to click **Run NPM Install** in cPanel because Nitro already bundled runtime dependencies.
- `VITE_*` variables are embedded into the browser bundle during build time. If you change Supabase `VITE_*` keys, rebuild with `NITRO_PRESET=node-server` in `frontend/`.
- Check **stderr.log** inside your application root if Passenger reports an error on startup.
