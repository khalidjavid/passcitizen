// The exam engine. Pure functions only, no browser or server APIs, so the same
// code runs for every country's pack and can be unit-tested with node --test.

export type Question = {
  id: string;
  topic: string;
  q: string;
  options: string[];
  /** Indexes of the correct option(s). Two indexes = a "select TWO" question. */
  answer: number[];
  /** One-line English fact used as the fallback explanation. */
  explain: string;
};

export type MockFormat = {
  questions: number;
  passMark: number;
  minutes: number;
};

export type PackMeta = {
  id: string;
  name: string;
  country: string;
  examLanguage: string;
  mock: MockFormat;
  topics: { id: string; name: string }[];
  /** Every Nth question (by bank order) is free. */
  freeEvery: number;
  price: { amount: number; currency: string; label: string };
};

export type QuestionProgress = {
  box: number; // Leitner box 0..5
  due: number; // epoch ms
  seen: number;
  correct: number;
};

export type Progress = {
  questions: Record<string, QuestionProgress>;
  mocks: { at: number; score: number; total: number }[];
};

export const emptyProgress = (): Progress => ({ questions: {}, mocks: [] });

const DAY = 24 * 60 * 60 * 1000;
/** Days until a question is due again, per Leitner box. */
export const BOX_INTERVAL_DAYS = [0, 1, 3, 7, 14, 30];

export function isMulti(q: Question): boolean {
  return q.answer.length > 1;
}

export function isTrueFalse(q: Question): boolean {
  return q.options.length === 2 && q.options[0] === "True" && q.options[1] === "False";
}

export function isCorrect(q: Question, chosen: number[]): boolean {
  if (chosen.length !== q.answer.length) return false;
  const want = [...q.answer].sort();
  const got = [...chosen].sort();
  return want.every((v, i) => v === got[i]);
}

/** Small seeded RNG so mocks and shuffles are reproducible in tests. */
export function rng(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 1_000_000) / 1_000_000;
  };
}

export function shuffle<T>(items: T[], random: () => number): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Display order for a question's options (True/False keeps its order). */
export function optionOrder(q: Question, random: () => number): number[] {
  const idx = q.options.map((_, i) => i);
  return isTrueFalse(q) ? idx : shuffle(idx, random);
}

/**
 * Build a mock exam: questions drawn from every topic in proportion to the
 * bank, so a mock looks like the real test rather than 24 history questions.
 */
export function buildMock(bank: Question[], size: number, random: () => number): Question[] {
  if (bank.length <= size) return shuffle(bank, random);
  const byTopic = new Map<string, Question[]>();
  for (const q of bank) {
    const list = byTopic.get(q.topic) ?? [];
    list.push(q);
    byTopic.set(q.topic, list);
  }
  const picked: Question[] = [];
  const topics = [...byTopic.keys()];
  // Floor allocation, then hand out the remainder to the largest topics.
  const alloc = new Map<string, number>();
  let used = 0;
  for (const t of topics) {
    const n = Math.floor((byTopic.get(t)!.length / bank.length) * size);
    alloc.set(t, n);
    used += n;
  }
  const bySize = [...topics].sort((a, b) => byTopic.get(b)!.length - byTopic.get(a)!.length);
  for (let i = 0; used < size; i = (i + 1) % bySize.length) {
    const t = bySize[i];
    if (alloc.get(t)! < byTopic.get(t)!.length) {
      alloc.set(t, alloc.get(t)! + 1);
      used++;
    }
  }
  for (const t of topics) {
    picked.push(...shuffle(byTopic.get(t)!, random).slice(0, alloc.get(t)!));
  }
  return shuffle(picked, random);
}

/** Leitner update: right answers move a question up a box, wrong ones reset it. */
export function updateQuestion(
  prev: QuestionProgress | undefined,
  correct: boolean,
  now: number,
): QuestionProgress {
  const p = prev ?? { box: 0, due: now, seen: 0, correct: 0 };
  const box = correct ? Math.min(p.box + 1, BOX_INTERVAL_DAYS.length - 1) : 0;
  return {
    box,
    due: now + BOX_INTERVAL_DAYS[box] * DAY,
    seen: p.seen + 1,
    correct: p.correct + (correct ? 1 : 0),
  };
}

export function dueQuestions(bank: Question[], progress: Progress, now: number): Question[] {
  return bank.filter((q) => {
    const p = progress.questions[q.id];
    return p !== undefined && p.due <= now;
  });
}

export type Readiness = {
  /** 0..100 */
  score: number;
  coverage: number;
  mastery: number;
  recentMockAverage: number | null;
  ready: boolean;
  advice: string;
};

/**
 * Readiness to book the real test. Deliberately stricter than the pass mark:
 * "ready" needs the last 3 mocks all at 21/24 or better and most of the bank seen.
 */
export function readiness(bank: Question[], progress: Progress, format: MockFormat): Readiness {
  const total = bank.length || 1;
  const seenIds = bank.filter((q) => progress.questions[q.id]?.seen);
  const coverage = seenIds.length / total;
  const mastery =
    seenIds.length === 0
      ? 0
      : seenIds.reduce((s, q) => s + progress.questions[q.id].box, 0) /
        (seenIds.length * (BOX_INTERVAL_DAYS.length - 1));
  const recent = progress.mocks.slice(-3);
  const recentMockAverage =
    recent.length === 0 ? null : recent.reduce((s, m) => s + m.score / m.total, 0) / recent.length;

  const mockPart = recentMockAverage ?? 0;
  let score = Math.round((0.3 * coverage + 0.3 * mastery + 0.4 * mockPart) * 100);
  if (recent.length === 0) score = Math.min(score, 60);

  const strongBar = Math.ceil(format.questions * 0.875) / format.questions;
  const ready =
    recent.length === 3 && recent.every((m) => m.score / m.total >= strongBar) && coverage >= 0.8;

  let advice: string;
  if (ready) advice = "You are consistently scoring well above the pass mark. You are ready to book.";
  else if (coverage < 0.5) advice = "Keep practising: you have not seen half of the questions yet.";
  else if (recent.length < 3) advice = "Take a few full mock tests to check your score under exam conditions.";
  else advice = `Aim for ${Math.ceil(format.questions * 0.875)}/${format.questions} or more in three mocks in a row before booking.`;

  return { score, coverage, mastery, recentMockAverage, ready, advice };
}

/** Which questions are in the free tier: every Nth one, so all topics are covered. */
export function freeSubset(bank: Question[], every: number): Question[] {
  return bank.filter((_, i) => i % every === 0);
}
