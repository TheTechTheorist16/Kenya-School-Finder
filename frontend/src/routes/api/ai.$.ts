import { createFileRoute } from "@tanstack/react-router";

const ALLOWED_METHODS = ["GET", "POST", "DELETE"] as const;
const FORWARDED_HEADERS = ["accept", "content-type", "x-session-token"] as const;

async function proxy({
  request,
  params,
}: {
  request: Request;
  params: { _splat?: string };
}): Promise<Response> {
  const method = request.method.toUpperCase();
  if (!ALLOWED_METHODS.includes(method as (typeof ALLOWED_METHODS)[number])) {
    return new Response(JSON.stringify({ detail: "Method not allowed" }), {
      status: 405,
      headers: { Allow: ALLOWED_METHODS.join(", "), "Content-Type": "application/json" },
    });
  }

  const base = process.env["AI_AGENT_BASE_URL"]?.trim();
  if (!base) {
    return new Response(JSON.stringify({ detail: "AI service is not configured on the server." }), {
      status: 503,
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  }

  const path = params._splat ?? "";
  if (
    path.startsWith("/") ||
    path.includes("\\") ||
    path.split("/").some((part) => part === "." || part === "..")
  ) {
    return new Response(JSON.stringify({ detail: "Invalid AI service path." }), {
      status: 400,
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  }

  const incomingUrl = new URL(request.url);
  let baseUrl: URL;
  let target: URL;
  try {
    baseUrl = new URL(`${base.replace(/\/+$/, "")}/`);
    if (baseUrl.protocol !== "https:" && baseUrl.protocol !== "http:") {
      throw new Error("Unsupported AI_AGENT_BASE_URL protocol.");
    }
    target = new URL(path, baseUrl);
    if (target.origin !== baseUrl.origin) {
      return new Response(JSON.stringify({ detail: "Invalid AI service path." }), {
        status: 400,
        headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
      });
    }
    target.search = incomingUrl.search;
  } catch {
    return new Response(JSON.stringify({ detail: "AI service configuration is invalid." }), {
      status: 500,
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  }

  const headers = new Headers();
  for (const name of FORWARDED_HEADERS) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }

  try {
    const init: RequestInit = {
      method,
      headers,
      signal: request.signal,
    };
    if (method === "POST") {
      init.body = await request.arrayBuffer();
    }
    const upstream = await fetch(target, init);

    if (upstream.status >= 500) {
      const retryAfter = upstream.headers.get("retry-after");
      return new Response(JSON.stringify({ detail: "AI service is temporarily unavailable." }), {
        status: upstream.status,
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "no-store",
          ...(retryAfter ? { "Retry-After": retryAfter } : {}),
        },
      });
    }

    const responseHeaders = new Headers({ "Cache-Control": "no-store" });
    for (const name of ["content-type", "retry-after", "x-request-id"]) {
      const value = upstream.headers.get(name);
      if (value) responseHeaders.set(name, value);
    }

    return new Response(upstream.body, {
      status: upstream.status,
      statusText: upstream.statusText,
      headers: responseHeaders,
    });
  } catch (error) {
    console.error("[AI proxy] Request to the upstream AI service failed.", error);
    return new Response(JSON.stringify({ detail: "AI service is unavailable." }), {
      status: 502,
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  }
}

export const Route = createFileRoute("/api/ai/$")({
  server: {
    handlers: {
      GET: proxy,
      POST: proxy,
      DELETE: proxy,
    },
  },
});
