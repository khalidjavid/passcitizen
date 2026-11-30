// Frequently asked questions. One source for the page, Google's FAQ structured data and llms.txt,
// so search engines and AI assistants read exactly what visitors see.
// Each answer starts with the direct answer (that is what AI engines quote), then the detail.
import { SITE } from "./site.ts";

export const FAQ: { q: string; a: string }[] = [
  {
    q: "What is the Life in the UK test?",
    a: "It is a computer-based test of 24 multiple-choice questions about British values, history, traditions and everyday life. Most people applying for settlement (indefinite leave to remain) or British citizenship must pass it. You have 45 minutes and need 18 correct answers (75%) to pass.",
  },
  {
    q: "Can I take the Life in the UK test in my own language?",
    a: "No. The test is only in English (people in Wales or Scotland can ask about Welsh or Scottish Gaelic). PassCitizen keeps every practice question in English, like the real test, and explains the answers in your language so you understand them.",
  },
  {
    q: "Which languages does PassCitizen explain answers in?",
    a: "English, Urdu, Hindi, Bengali, Punjabi, Arabic, Malayalam, Nepali, Tagalog, Romanian and Cantonese. Key English words from the test stay in English inside each explanation, so you recognise them on the day.",
  },
  {
    q: "How is PassCitizen different from a translated question app?",
    a: "A translation shows you the question in another language. PassCitizen explains why the right answer is right, and why your answer was wrong, in your language. You keep practising in English, the language of the real test.",
  },
  {
    q: "Is PassCitizen free?",
    a: "You can start free, with a set of questions from every topic and one full mock test. Full access to every question and unlimited mock tests is a single payment of £9.99. There is no subscription.",
  },
  {
    q: "Are these the real test questions?",
    a: "No. Nobody can legally offer the real questions. PassCitizen's questions are original and written from the official handbook, 'Life in the United Kingdom: A Guide for New Residents', so they cover the same facts in the same format.",
  },
  {
    q: "Is PassCitizen an official Home Office app?",
    a: "No. PassCitizen is an independent study app. It is not affiliated with or endorsed by the Home Office or the official test provider.",
  },
  {
    q: "How much does the real test cost and how do I book it?",
    a: "The test costs £50 per attempt. You book it online through the official Life in the UK test booking service on GOV.UK, at least 3 days before you want to take it.",
  },
  {
    q: "How do I know when I'm ready to book?",
    a: "PassCitizen gives you a readiness score based on how many questions you have mastered and your recent mock test results. A good sign is scoring well above the pass mark (21 or more out of 24) in several mock tests in a row.",
  },
  {
    q: "Does it work on iPhone, Android and computers?",
    a: `Yes. PassCitizen is being built for iPhone, Android and the web, with one account across all of them. The phone apps open in ${SITE.launch}.`,
  },
];
