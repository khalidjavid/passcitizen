// Content checks for a question pack. Run in tests and before every release, so
// a typo in a pack can never ship a question with no valid answer.
import type { PackMeta, Question } from "./engine.ts";

export function validatePack(meta: PackMeta, questions: Question[]): string[] {
  const errors: string[] = [];
  const topicIds = new Set(meta.topics.map((t) => t.id));
  const seen = new Set<string>();

  questions.forEach((q, i) => {
    const where = `${q.id ?? `#${i}`}`;
    if (!q.id) errors.push(`${where}: missing id`);
    if (seen.has(q.id)) errors.push(`${where}: duplicate id`);
    seen.add(q.id);
    if (!topicIds.has(q.topic)) errors.push(`${where}: unknown topic "${q.topic}"`);
    if (!q.q?.trim()) errors.push(`${where}: empty question text`);
    if (!Array.isArray(q.options) || q.options.length < 2) errors.push(`${where}: needs at least 2 options`);
    if (new Set(q.options).size !== q.options.length) errors.push(`${where}: duplicate options`);
    if (!Array.isArray(q.answer) || q.answer.length < 1 || q.answer.length > 2)
      errors.push(`${where}: answer must list 1 or 2 option indexes`);
    for (const a of q.answer ?? []) {
      if (!Number.isInteger(a) || a < 0 || a >= q.options.length) errors.push(`${where}: answer index ${a} out of range`);
    }
    if (new Set(q.answer).size !== q.answer.length) errors.push(`${where}: answer repeats an option`);
    const saysTwo = /select two/i.test(q.q);
    if (q.answer.length === 2 && !saysTwo) errors.push(`${where}: two answers but the text doesn't say "Select TWO"`);
    if (q.answer.length === 1 && saysTwo) errors.push(`${where}: says "Select TWO" but has one answer`);
    if (!q.explain?.trim()) errors.push(`${where}: missing explain`);
  });

  if (meta.mock.passMark > meta.mock.questions) errors.push("mock pass mark is higher than the number of questions");
  return errors;
}
