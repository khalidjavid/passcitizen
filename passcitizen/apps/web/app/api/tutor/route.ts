// The one door the AI tutor goes through, for iOS, Android and web alike.
// Apps never call the AI provider directly and never hold its API key.
//
// Enforced here:
//  - only the fields listed in AI_ALLOWED_FIELDS are accepted (no names/emails reach the AI)
//  - every field is type- and length-checked; the question text is looked up on the
//    server by id, never taken from the request (the client can't inject its own prompt text)
//  - request body size is capped
//  - per-client rate limit and a daily request cap (spend guard)
//  - English with no follow-up is answered from the built-in explanation: no AI cost
//  - if the AI declines or fails, the built-in explanation is returned instead
//
// Rate limit and daily cap are in memory, so they are per server instance. Before launch
// swap them for Upstash (shared across instances). See ARCHITECTURE.md.
import Anthropic from "@anthropic-ai/sdk";
import { AI_ALLOWED_FIELDS, demoExplanation, getLanguage, getPack, isCorrect, LANGUAGES, type Question } from "@passcitizen/core";

const MAX_BODY_BYTES = 4_000;
const MAX_FOLLOW_UP_CHARS = 500;
const MODEL = "claude-opus-5-5";
const PER_CLIENT_PER_MINUTE = 6;
const PER_CLIENT_PER_DAY = 60;
const DAILY_AI_CAP = Number(process.env.TUTOR_DAILY_CAP ?? 2_000);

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
  if (!Array.isArray(b.chosen) || b.chosen.length < 1 || b.chosen.length > 2 || !b.chosen.every((n) => Number.isInteger(n) && n >= 0 && n < q.options.length))
    return "chosen must list 1–2 valid option indexes.";
  if (typeof b.language !== "string" || !LANGUAGES.some((l) => l.code === b.language)) return "Unsupported language.";
  if (b.followUp !== undefined && (typeof b.followUp !== "string" || b.followUp.length > MAX_FOLLOW_UP_CHARS))
    return `followUp must be text under ${MAX_FOLLOW_UP_CHARS} characters.`;
  const followUp = typeof b.followUp === "string" && b.followUp.trim() ? b.followUp.trim() : undefined;
  return { packId: b.packId, questionId: b.questionId, chosen: b.chosen as number[], language: b.language, followUp };
}

// ---- rate limiting (in memory; per instance) ----
const hits = new Map<string, number[]>();
let day = new Date().toISOString().slice(0, 10);
let aiCallsToday = 0;

function limited(client: string, now: number): boolean {
  const list = (hits.get(client) ?? []).filter((t) => now - t < 86_400_000);
  const lastMinute = list.filter((t) => now - t < 60_000).length;
  if (lastMinute >= PER_CLIENT_PER_MINUTE || list.length >= PER_CLIENT_PER_DAY) {
    hits.set(client, list);
    return true;
  }
  list.push(now);
  hits.set(client, list);
  if (hits.size > 50_000) hits.clear(); // memory guard
  return false;
}

function underDailyCap(): boolean {
  const today = new Date().toISOString().slice(0, 10);
  if (today !== day) {
    day = today;
    aiCallsToday = 0;
  }
  return aiCallsToday < DAILY_AI_CAP;
}

function clientKey(request: Request): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
}

// ---- CORS: the web build of the app may run on another origin ----
function corsHeaders(request: Request): Record<string, string> {
  const origin = request.headers.get("origin");
  const allowed = (process.env.TUTOR_ALLOWED_ORIGINS ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  const devOk = process.env.NODE_ENV !== "production" && origin !== null && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
  if (origin && (allowed.includes(origin) || devOk)) {
    return { "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "content-type", Vary: "Origin" };
  }
  return {};
}

function json(request: Request, body: unknown, status = 200): Response {
  return Response.json(body, { status, headers: corsHeaders(request) });
}

export function OPTIONS(request: Request): Response {
  return new Response(null, { status: 204, headers: corsHeaders(request) });
}

// ---- the AI call ----
let client: Anthropic | null = null;
function anthropic(): Anthropic | null {
  if (!process.env.ANTHROPIC_API_KEY) return null;
  client ??= new Anthropic();
  return client;
}

function prompt(q: Question, chosen: number[], languageName: string, examName: string) {
  const letters = (idx: number[]) => idx.map((i) => `"${q.options[i]}"`).join(" and ");
  const system = [
    `You are a patient tutor helping someone prepare for the ${examName}.`,
    `Reply in ${languageName}, in plain words a learner understands. Keep key English terms from the test in English, in brackets, so they recognise them in the exam.`,
    "Keep it under 120 words. No headings. Do not invent facts beyond the question and the reference explanation; if unsure, say so.",
    "Only help with this question and the test topic. Politely decline anything else.",
  ].join("\n");
  const context = [
    `Question: ${q.q}`,
    `Options: ${q.options.map((o) => `"${o}"`).join(", ")}`,
    `Correct answer: ${letters(q.answer)}`,
    `Learner chose: ${letters(chosen)}`,
    `Reference explanation (English): ${q.explain}`,
  ].join("\n");
  return { system, context };
}

export async function POST(request: Request): Promise<Response> {
  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) return json(request, { error: "Request too large." }, 413);
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return json(request, { error: "Body must be valid JSON." }, 400);
  }
  const req = parse(body);
  if (typeof req === "string") return json(request, { error: req }, 400);

  const pack = getPack(req.packId)!;
  const q = pack.questions.find((x) => x.id === req.questionId)!;
  const lang = getLanguage(req.language);
  const builtIn = { questionId: q.id, language: "en", explanation: q.explain, source: "built-in" as const };

  // English with no follow-up: the built-in explanation already answers it.
  if (lang.code === "en" && !req.followUp) return json(request, builtIn);

  const ai = anthropic();
  // No AI key yet: demo answer (no AI, no cost).
  if (!ai) return json(request, { questionId: q.id, language: lang.code, explanation: demoExplanation(q, lang.code), source: "demo" });
  if (limited(clientKey(request), Date.now())) return json(request, { error: "Too many tutor requests. Try again in a minute." }, 429);
  if (!underDailyCap()) return json(request, { ...builtIn, notice: "The live tutor is busy today. Here is the built-in explanation." }, 503);

  const { system, context } = prompt(q, req.chosen, lang.name, pack.meta.name);
  const userText = req.followUp ? `${context}\n\nThe learner asks: ${req.followUp}` : `${context}\n\nExplain why the correct answer is right${!isCorrect(q, req.chosen) ?" and why the learner's choice is not" : ""}.`;

  aiCallsToday++;
  try {
    const msg = await ai.beta.messages.create({
      model: MODEL,
      max_tokens: 2_000,
      system,
      output_config: { effort: "low" },
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      messages: [{ role: "user", content: userText }],
    });
    if (msg.stop_reason === "refusal") return json(request, { ...builtIn, notice: "The tutor could not answer this one. Here is the built-in explanation." });
    const text = msg.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("").trim();
    if (!text) return json(request, builtIn);
    return json(request, { questionId: q.id, language: lang.code, explanation: text, source: "ai" });
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) return json(request, { ...builtIn, notice: "The tutor is busy. Try again shortly." }, 503);
    if (err instanceof Anthropic.APIError) console.error("tutor: Claude API error", err.status, err.message);
    else console.error("tutor: unexpected error", err);
    return json(request, { ...builtIn, notice: "The tutor is unavailable right now." }, 502);
  }
}
