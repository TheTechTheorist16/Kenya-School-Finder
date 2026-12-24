import { createFileRoute } from "@tanstack/react-router";

/**
 * Read-only proxy to the Kenya School Finder FastAPI backend.
 * The upstream API does not send CORS headers, so browser requests are routed
 * through here (same-origin) instead of calling it directly.
 */
const UPSTREAM = process.env["KSF_API_BASE_URL"] ?? "https://kenya-school-finder-api1.onrender.com";

async function proxy({ request, params }: { request: Request; params: { _splat?: string } }) {
  const path = params._splat ?? "";
  const url = new URL(request.url);
  const target = `${UPSTREAM}/${path}${url.search}`;

  try {
    const upstream = await fetch(target, {
      method: "GET",
      headers: { Accept: "application/json" },
    });
    const body = await upstream.text();
    return new Response(body, {
      status: upstream.status,
      headers: {
        "content-type": upstream.headers.get("content-type") ?? "application/json",
        "cache-control": "public, max-age=60",
      },
    });
  } catch {
    return new Response(JSON.stringify({ detail: "Upstream schools service is unavailable" }), {
      status: 502,
      headers: { "content-type": "application/json" },
    });
  }
}

export const Route = createFileRoute("/api/public/ksf/$")({
  server: {
    handlers: {
      GET: proxy,
    },
  },
});
