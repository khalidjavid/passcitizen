// Demo tutor: used when no AI key is set up yet. No AI, no cost, no data leaves our server.
// It gives the correct answer with a short phrase in the learner's language plus the built-in
// English explanation, so the full flow can be shown and tested before the live tutor is on.
import type { Question } from "./engine.ts";

const PHRASES: Record<string, { correct: string; why: string }> = {
  en: { correct: "The correct answer is", why: "Why" },
  ur: { correct: "درست جواب ہے", why: "وجہ" },
  hi: { correct: "सही उत्तर है", why: "क्यों" },
  bn: { correct: "সঠিক উত্তর হলো", why: "কেন" },
  pa: { correct: "ਸਹੀ ਜਵਾਬ ਹੈ", why: "ਕਿਉਂ" },
  ar: { correct: "الإجابة الصحيحة هي", why: "السبب" },
  ml: { correct: "ശരിയായ ഉത്തരം", why: "കാരണം" },
  ne: { correct: "सही उत्तर हो", why: "किन" },
  tl: { correct: "Ang tamang sagot ay", why: "Bakit" },
  ro: { correct: "Răspunsul corect este", why: "De ce" },
  yue: { correct: "正確答案是", why: "原因" },
};

export const DEMO_LABEL = "Demo answer. The live AI tutor will explain fully in your language once it is switched on.";

export function demoExplanation(q: Question, language: string): string {
  const p = PHRASES[language] ?? PHRASES.en;
  const answer = q.answer.map((i) => `"${q.options[i]}"`).join(" + ");
  // Each part on its own line so right-to-left phrases and English text don't get mixed on one line.
  return `${p.correct}:\n${answer}\n${p.why}:\n${q.explain}`;
}
