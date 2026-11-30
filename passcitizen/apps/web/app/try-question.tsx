"use client";
// "Try a real question" card in the hero: the visitor answers, then reads the explanation
// in their own language. Example text is fixed (no AI call), so it is free, instant and private.
import { useEffect, useState } from "react";

const QUESTION = "Which Roman emperor led the successful invasion of Britain in AD 43?";
const OPTIONS = ["Julius Caesar", "Claudius", "Hadrian", "Constantine"];
const ANSWER = 1;

const EXPLANATIONS: { code: string; label: string; rtl?: boolean; text: string }[] = [
  { code: "en", label: "English", text: "The answer is Claudius. Julius Caesar came to Britain in 55 BC but did not conquer it. In AD 43 the army of Emperor Claudius invaded successfully." },
  { code: "ur", label: "اردو", rtl: true, text: "صحیح جواب \"Claudius\" ہے۔ جولیس سیزر نے 55 قبل مسیح میں حملہ کیا مگر برطانیہ فتح نہیں کر سکا۔ 43 عیسوی میں شہنشاہ کلاڈیئس کی فوج نے کامیابی سے حملہ کیا۔" },
  { code: "hi", label: "हिन्दी", text: "सही उत्तर \"Claudius\" है। जूलियस सीज़र 55 ईसा पूर्व में ब्रिटेन आया, लेकिन उसे जीत नहीं पाया। 43 ईस्वी में सम्राट क्लॉडियस की सेना ने सफल आक्रमण किया।" },
  { code: "bn", label: "বাংলা", text: "সঠিক উত্তর \"Claudius\"। জুলিয়াস সিজার ৫৫ খ্রিস্টপূর্বাব্দে ব্রিটেনে এসেছিলেন, কিন্তু জয় করতে পারেননি। ৪৩ খ্রিস্টাব্দে সম্রাট ক্লডিয়াসের সেনাবাহিনী সফলভাবে আক্রমণ করে।" },
  { code: "ar", label: "العربية", rtl: true, text: "الإجابة الصحيحة هي \"Claudius\". جاء يوليوس قيصر إلى بريطانيا عام 55 قبل الميلاد لكنه لم يتمكن من غزوها. وفي عام 43 ميلادية نجح جيش الإمبراطور كلوديوس في غزوها." },
  { code: "ro", label: "Română", text: "Răspunsul corect este „Claudius”. Iulius Cezar a venit în Britannia în anul 55 î.Hr., dar nu a cucerit-o. În anul 43 d.Hr., armata împăratului Claudius a invadat-o cu succes." },
];

export function TryQuestion() {
  const [picked, setPicked] = useState<number | null>(null);
  const [lang, setLang] = useState("ur");
  const [seconds, setSeconds] = useState(45 * 60 - 19);

  // A ticking clock, like the real 45-minute test. Stops once the visitor answers.
  useEffect(() => {
    if (picked !== null) return;
    const t = setInterval(() => setSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [picked]);

  const done = picked !== null;
  const ex = EXPLANATIONS.find((e) => e.code === lang)!;
  const clock = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

  return (
    <div className="try" aria-label="Try a practice question">
      <div className="try-top">
        <span><b>Try it</b> · Question 7 of 24</span>
        <span className="timer" aria-hidden="true">{clock}</span>
      </div>
      <h3>{QUESTION}</h3>
      <div className="opts" role="group" aria-label="Answers">
        {OPTIONS.map((o, i) => {
          const cls = !done ? "" : i === ANSWER ? "right" : i === picked ? "wrong" : "";
          return (
            <button key={o} type="button" className={`opt ${cls}`} onClick={() => setPicked(i)} disabled={done} aria-pressed={picked === i}>
              {o}
            </button>
          );
        })}
      </div>

      {!done && <p className="try-hint">Pick an answer to see how PassCitizen explains it in your language.</p>}

      {done && (
        <div aria-live="polite">
          <p className={`verdict ${picked === ANSWER ? "good" : "bad"}`}>{picked === ANSWER ? "Correct! Here's why:" : "Not quite. Here's why:"}</p>
          <div className="langs-mini" role="group" aria-label="Explanation language">
            {EXPLANATIONS.map((e) => (
              <button key={e.code} type="button" className="chip" aria-pressed={lang === e.code} onClick={() => setLang(e.code)} lang={e.code}>
                {e.label}
              </button>
            ))}
          </div>
          <div className="explain" key={lang} dir={ex.rtl ? "rtl" : "ltr"} lang={ex.code}>
            {ex.text}
            <small dir="ltr">Example explanation · 11 languages in the app</small>
          </div>
          <button type="button" className="chip" style={{ marginTop: 12 }} onClick={() => setPicked(null)}>
            Try again
          </button>
        </div>
      )}
    </div>
  );
}
