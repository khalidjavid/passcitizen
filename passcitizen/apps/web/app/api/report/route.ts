// "Report" button on AI answers (Google Play AI-content policy expects in-app reporting).
// Receives only the question id, language, a reason and the AI text that was shown.
// Logged for now; with the backend step this writes to a Supabase table for review.
import { getPack, LANGUAGES } from "@passcitizen/core";

const MAX_BODY_BYTES = 6_000;
const REASONS = ["wrong", "offensive", "unclear", "other"] as const;

export async function POST(request: Request): Promise<Response> {
  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) return Response.json({ error: "Request too large." }, { status: 413 });
  let b: Record<string, unknown>;
  try {
    b = JSON.parse(raw);
  } catch {
    return Response.json({ error: "Body must be valid JSON." }, { status: 400 });
  }
  const pack = typeof b?.packId === "string" ? getPack(b.packId) : undefined;
  const ok =
    pack &&
    typeof b.questionId === "string" && pack.questions.some((q) => q.id === b.questionId) &&
    typeof b.language === "string" && LANGUAGES.some((l) => l.code === b.language) &&
    typeof b.reason === "string" && (REASONS as readonly string[]).includes(b.reason) &&
    typeof b.explanation === "string" && b.explanation.length <= 4_000 &&
    Object.keys(b).every((k) => ["packId", "questionId", "language", "reason", "explanation"].includes(k));
  if (!ok) return Response.json({ error: "Invalid report." }, { status: 400 });
  console.warn("AI answer reported", JSON.stringify(b));
  const origin = request.headers.get("origin");
  const headers: Record<string, string> =
    origin && process.env.NODE_ENV !== "production" && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin) ? { "Access-Control-Allow-Origin": origin } : {};
  return Response.json({ ok: true }, { headers });
}

export function OPTIONS(request: Request): Response {
  const origin = request.headers.get("origin") ?? "";
  const dev = process.env.NODE_ENV !== "production" && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
  return new Response(null, {
    status: 204,
    headers: dev ? { "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "content-type" } : {},
  });
}
