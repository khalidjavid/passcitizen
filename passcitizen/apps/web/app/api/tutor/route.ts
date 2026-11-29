// The one door the AI tutor goes through, for iOS, Android and web alike.
// Apps never call the AI provider directly and never hold its API key.
//
// Already enforced here:
//  - only the fields listed in AI_ALLOWED_FIELDS are accepted (no names/emails reach the AI)
//  - every field is type- and length-checked; the question text is looked up on the
//    server by id, never taken from the request
//  - request body size is capped
// Next build step: pre-written explanations lookup, the Claude call, per-user rate
// limit (Upstash) and a monthly spend cap. See ARCHITECTURE.md.
import { AI_ALLOWED_FIELDS, getLanguage, getPack, LANGUAGES } from "@passcitizen/core";

const MAX_BODY_BYTES = 4_000;
const MAX_FOLLOW_UP_CHARS = 500;

type TutorRequest = {
  packId: string;
  questionId: string;
  chosen: number[];
  language: string;
  followUp?: string;
};

function parse(body: unknown): TutorRequest | string {
  if (typeof body !== "object" || body === null || Array.isArray(body)) return "Body must be a JSON object.";
  const extra = Object.keys(body).filter((k) => !(AI_ALLOWED_FIELDS as readonly string[]).includes(k));
  if (extra.length) return `Unexpected field(s): ${extra.join(", ")}`;
  const b = body as Record<string, unknown>;
  if (typeof b.packId !== "string" || !getPack(b.packId)) return "Unknown pack.";
  const pack = getPack(b.packId)!;
  if (typeof b.questionId !== "string") return "questionId must be a string.";
  const q = pack.questions.find((x) => x.id === b.questionId);
  if (!q) return "Unknown question.";
  if (!Array.isArray(b.chosen) || b.chosen.length > 2 || !b.chosen.every((n) => Number.isInteger(n) && n >= 0 && n < q.options.length))
    return "chosen must list 1–2 valid option indexes.";
  if (typeof b.language !== "string" || !LANGUAGES.some((l) => l.code === b.language)) return "Unsupported language.";
  if (b.followUp !== undefined && (typeof b.followUp !== "string" || b.followUp.length > MAX_FOLLOW_UP_CHARS))
    return `followUp must be text under ${MAX_FOLLOW_UP_CHARS} characters.`;
  return { packId: b.packId, questionId: b.questionId, chosen: b.chosen as number[], language: b.language, followUp: b.followUp as string | undefined };
}

export async function POST(request: Request): Promise<Response> {
  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) return Response.json({ error: "Request too large." }, { status: 413 });
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return Response.json({ error: "Body must be valid JSON." }, { status: 400 });
  }
  const req = parse(json);
  if (typeof req === "string") return Response.json({ error: req }, { status: 400 });

  const q = getPack(req.packId)!.questions.find((x) => x.id === req.questionId)!;
  // Until the AI step is wired up, return the built-in English explanation.
  return Response.json({
    questionId: q.id,
    language: getLanguage(req.language).code,
    explanation: q.explain,
    source: "built-in",
  });
}
