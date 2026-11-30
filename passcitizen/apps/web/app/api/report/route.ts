// "Report" button on AI answers (Google Play AI-content policy expects in-app reporting).
// Receives only the question id, language, a reason and the AI text that was shown.
// Logged for now; with the backend step this writes to a Supabase table for review.
import { getPack, LANGUAGES } from "@passcitizen/core";
import { json, preflight, readJsonObject } from "../../../lib/http.ts";

const MAX_BODY_BYTES = 6_000;
const REASONS = ["wrong", "offensive", "unclear", "other"] as const;

export const OPTIONS = preflight;

export async function POST(request: Request): Promise<Response> {
  const b = await readJsonObject(request, MAX_BODY_BYTES);
  if (b instanceof Response) return b;
  const pack = typeof b.packId === "string" ? getPack(b.packId) : undefined;
  const ok =
    pack &&
    typeof b.questionId === "string" && pack.questions.some((q) => q.id === b.questionId) &&
    typeof b.language === "string" && LANGUAGES.some((l) => l.code === b.language) &&
    typeof b.reason === "string" && (REASONS as readonly string[]).includes(b.reason) &&
    typeof b.explanation === "string" && b.explanation.length <= 4_000 &&
    Object.keys(b).every((k) => ["packId", "questionId", "language", "reason", "explanation"].includes(k));
  if (!ok) return json(request, { error: "Invalid report." }, 400);
  console.warn("AI answer reported", JSON.stringify(b));
  return json(request, { ok: true });
}
