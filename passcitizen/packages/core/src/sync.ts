// Merging progress from two devices (or this device and the account copy).
// Pure and order-independent: merge(a, b) equals merge(b, a), and merging twice changes nothing,
// so syncing can be retried safely.
import type { Progress, QuestionProgress } from "./engine.ts";

function newer(a: QuestionProgress, b: QuestionProgress): QuestionProgress {
  // The copy answered more times has the fuller history; on a tie the later review date wins.
  if (a.seen !== b.seen) return a.seen > b.seen ? a : b;
  if (a.due !== b.due) return a.due > b.due ? a : b;
  return a.box >= b.box ? a : b;
}

export function mergeProgress(a: Progress, b: Progress): Progress {
  const questions: Record<string, QuestionProgress> = { ...a.questions };
  for (const [id, q] of Object.entries(b.questions)) questions[id] = questions[id] ? newer(questions[id], q) : q;

  const seen = new Set<string>();
  const mocks = [...a.mocks, ...b.mocks]
    .filter((m) => {
      const key = `${m.at}:${m.score}:${m.total}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((x, y) => x.at - y.at);
  return { questions, mocks };
}

/** Basic shape check for progress read back from the server, so bad data can't crash the app. */
export function isProgress(x: unknown): x is Progress {
  if (typeof x !== "object" || x === null) return false;
  const p = x as Progress;
  if (typeof p.questions !== "object" || p.questions === null || !Array.isArray(p.mocks)) return false;
  const num = (n: unknown) => typeof n === "number" && Number.isFinite(n);
  return (
    Object.values(p.questions).every((q) => q && num(q.box) && num(q.due) && num(q.seen) && num(q.correct)) &&
    p.mocks.every((m) => m && num(m.at) && num(m.score) && num(m.total))
  );
}

/** Simple email check before asking the server to send a sign-in code. */
export function looksLikeEmail(s: string): boolean {
  return s.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);
}
