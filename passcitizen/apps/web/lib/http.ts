// Shared helpers for the API routes: CORS for the web build of the app, JSON replies, body reading.

const DEV_ORIGIN = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

/** Origins allowed to call the API from a browser: TUTOR_ALLOWED_ORIGINS, plus localhost in development. */
export function isAllowedOrigin(origin: string | null): origin is string {
  if (!origin) return false;
  const allowed = (process.env.TUTOR_ALLOWED_ORIGINS ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  return allowed.includes(origin) || (process.env.NODE_ENV !== "production" && DEV_ORIGIN.test(origin));
}

export function corsHeaders(request: Request): Record<string, string> {
  const origin = request.headers.get("origin");
  if (!isAllowedOrigin(origin)) return {};
  return { "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "content-type, authorization", Vary: "Origin" };
}

export function json(request: Request, body: unknown, status = 200): Response {
  return Response.json(body, { status, headers: corsHeaders(request) });
}

export function preflight(request: Request): Response {
  return new Response(null, { status: 204, headers: corsHeaders(request) });
}

/** Reads a small JSON object body. Returns an error Response if it's too big or not an object. */
export async function readJsonObject(request: Request, maxBytes: number): Promise<Record<string, unknown> | Response> {
  const raw = await request.text();
  if (raw.length > maxBytes) return json(request, { error: "Request too large." }, 413);
  try {
    const body: unknown = JSON.parse(raw);
    if (typeof body === "object" && body !== null && !Array.isArray(body)) return body as Record<string, unknown>;
  } catch {
    // fall through
  }
  return json(request, { error: "Body must be a JSON object." }, 400);
}
