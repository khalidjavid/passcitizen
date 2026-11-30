import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  buildMock, emptyProgress, freeSubset, isCorrect, optionOrder, readiness, rng, updateQuestion,
  type PackMeta, type Question,
} from "../src/engine.ts";
import { validatePack } from "../src/validate.ts";
import { mayUseLiveAi, needsConsentPrompt, AI_CONSENT_VERSION } from "../src/ai-consent.ts";
import { demoExplanation } from "../src/demo-tutor.ts";
import { LANGUAGES } from "../src/languages.ts";
import { isProgress, looksLikeEmail, mergeProgress } from "../src/sync.ts";
import { FREE_MOCKS, hasFullAccess, mayTakeMock, practiceBank, storeProductId } from "../src/access.ts";

const meta: PackMeta = JSON.parse(readFileSync(new URL("../packs/uk-life/pack.json", import.meta.url), "utf8"));
const bank: Question[] = JSON.parse(readFileSync(new URL("../packs/uk-life/questions.json", import.meta.url), "utf8"));
const DAY = 86_400_000;

test("UK pack content is valid", () => {
  assert.deepEqual(validatePack(meta, bank), []);
});

test("validator catches broken questions", () => {
  const bad: Question[] = [
    { id: "x1", topic: "history", q: "Which?", options: ["A", "B"], answer: [5], explain: "e" },
    { id: "x1", topic: "nope", q: "Pick", options: ["A", "B", "C"], answer: [0, 1], explain: "e" },
  ];
  const errors = validatePack(meta, bad);
  assert.ok(errors.some((e) => e.includes("out of range")));
  assert.ok(errors.some((e) => e.includes("duplicate id")));
  assert.ok(errors.some((e) => e.includes("unknown topic")));
  assert.ok(errors.some((e) => e.includes("Select TWO")));
});

test("single and select-two answers are marked correctly", () => {
  const single = bank.find((q) => q.answer.length === 1)!;
  const multi = bank.find((q) => q.answer.length === 2)!;
  assert.equal(isCorrect(single, single.answer), true);
  assert.equal(isCorrect(single, [(single.answer[0] + 1) % single.options.length]), false);
  assert.equal(isCorrect(multi, [...multi.answer].reverse()), true);
  assert.equal(isCorrect(multi, [multi.answer[0]]), false);
});

test("mock has 24 unique questions covering every topic", () => {
  const mock = buildMock(bank, meta.mock.questions, rng(42));
  assert.equal(mock.length, 24);
  assert.equal(new Set(mock.map((q) => q.id)).size, 24);
  for (const t of meta.topics) assert.ok(mock.some((q) => q.topic === t.id), `missing topic ${t.id}`);
});

test("True/False keeps its order; other options are shuffled but complete", () => {
  const tf = bank.find((q) => q.options[0] === "True")!;
  assert.deepEqual(optionOrder(tf, rng(1)), [0, 1]);
  const four = bank.find((q) => q.options.length === 4)!;
  assert.deepEqual([...optionOrder(four, rng(7))].sort(), [0, 1, 2, 3]);
});

test("Leitner: right answers space out, a wrong answer resets", () => {
  const now = 1_000_000;
  let p = updateQuestion(undefined, true, now);
  assert.equal(p.box, 1);
  assert.equal(p.due, now + 1 * DAY);
  p = updateQuestion(p, true, now);
  assert.equal(p.box, 2);
  assert.equal(p.due, now + 3 * DAY);
  p = updateQuestion(p, false, now);
  assert.equal(p.box, 0);
  assert.equal(p.due, now);
  assert.equal(p.seen, 3);
  assert.equal(p.correct, 2);
});

test("readiness: not ready without mocks; ready after 3 strong mocks and good coverage", () => {
  const progress = emptyProgress();
  for (const q of bank) progress.questions[q.id] = { box: 4, due: 0, seen: 3, correct: 3 };
  const before = readiness(bank, progress, meta.mock);
  assert.equal(before.ready, false);
  assert.ok(before.score <= 60);
  progress.mocks.push({ at: 1, score: 22, total: 24 }, { at: 2, score: 23, total: 24 }, { at: 3, score: 21, total: 24 });
  const after = readiness(bank, progress, meta.mock);
  assert.equal(after.ready, true);
  progress.mocks.push({ at: 4, score: 19, total: 24 });
  assert.equal(readiness(bank, progress, meta.mock).ready, false, "a pass that's only just above the mark isn't 'ready'");
});

test("free tier covers every topic", () => {
  const free = freeSubset(bank, meta.freeEvery);
  assert.ok(free.length > 0 && free.length < bank.length);
  for (const t of meta.topics) assert.ok(free.some((q) => q.topic === t.id), `free tier missing ${t.id}`);
});

test("AI consent: ask first, and ask again when the disclosure changes", () => {
  assert.equal(needsConsentPrompt(null), true);
  assert.equal(mayUseLiveAi(null), false);
  const yes = { version: AI_CONSENT_VERSION, allowed: true, at: 1 };
  assert.equal(needsConsentPrompt(yes), false);
  assert.equal(mayUseLiveAi(yes), true);
  assert.equal(mayUseLiveAi({ ...yes, allowed: false }), false);
  assert.equal(needsConsentPrompt({ ...yes, version: AI_CONSENT_VERSION - 1 }), true);
});

test("demo tutor: every app language has a phrase and the right answer is named", () => {
  const q = bank.find((x) => x.answer.length === 2)!;
  for (const l of LANGUAGES) {
    const text = demoExplanation(q, l.code);
    for (const a of q.answer) assert.ok(text.includes(q.options[a]), `${l.code} names the answer`);
    if (l.code !== "en") assert.ok(!text.startsWith("The correct answer"), `${l.code} has its own phrase`);
  }
});

test("access: free tier is a slice of every topic, full unlocks all", () => {
  const pack = { meta, questions: bank };
  const free = practiceBank(pack, false);
  assert.ok(free.length > 0 && free.length < bank.length);
  for (const t of meta.topics) assert.ok(free.some((q) => q.topic === t.id), `free tier covers ${t.id}`);
  assert.ok(free.length >= meta.mock.questions, "free tier is big enough for the free mock");
  assert.equal(practiceBank(pack, true).length, bank.length);

  const p = emptyProgress();
  assert.equal(mayTakeMock(p, false), true);
  for (let n = 0; n < FREE_MOCKS; n++) p.mocks.push({ at: n, score: 0, total: 24 });
  assert.equal(mayTakeMock(p, false), false);
  assert.equal(mayTakeMock(p, true), true);

  assert.equal(hasFullAccess(null, "uk-life"), false);
  assert.equal(hasFullAccess({ packId: "uk-life", source: "demo", at: 1 }, "uk-life"), true);
  assert.equal(hasFullAccess({ packId: "other", source: "demo", at: 1 }, "uk-life"), false);
  assert.match(storeProductId("uk-life"), /^[a-z0-9_.]+$/, "store product ids allow only a-z 0-9 _ .");
});

test("sync: merging progress from two devices keeps the fuller history and every mock", () => {
  const a = emptyProgress();
  const b = emptyProgress();
  a.questions["uk-001"] = { box: 2, due: 10, seen: 3, correct: 2 };
  b.questions["uk-001"] = { box: 0, due: 20, seen: 1, correct: 0 };
  b.questions["uk-002"] = { box: 1, due: 5, seen: 1, correct: 1 };
  a.mocks.push({ at: 1, score: 20, total: 24 });
  b.mocks.push({ at: 1, score: 20, total: 24 }, { at: 2, score: 12, total: 24 });

  const m = mergeProgress(a, b);
  assert.deepEqual(m.questions["uk-001"], a.questions["uk-001"]);
  assert.deepEqual(m.questions["uk-002"], b.questions["uk-002"]);
  assert.equal(m.mocks.length, 2);
  assert.deepEqual(mergeProgress(b, a), m, "order doesn't matter");
  assert.deepEqual(mergeProgress(m, m), m, "merging again changes nothing");

  assert.equal(isProgress(m), true);
  assert.equal(isProgress({ questions: { x: { box: "1" } }, mocks: [] }), false);
  assert.equal(isProgress(null), false);
  assert.equal(looksLikeEmail("learner@example.com"), true);
  assert.equal(looksLikeEmail("not an email"), false);
});
