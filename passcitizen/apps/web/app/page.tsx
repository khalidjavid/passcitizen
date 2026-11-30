// Marketing home page. Pre-rendered at build time and served from the CDN, so it stays fast
// under any amount of ad traffic. Every claim here must be true of the app (no invented reviews,
// numbers or features): it protects trust, ad accounts and store reviews alike.
import type { ReactNode } from "react";
import { LANGUAGES, PACKS, practiceBank } from "@passcitizen/core";
import { FAQ } from "../lib/faq.ts";
import { SITE, TEST_FACTS } from "../lib/site.ts";
import { Reveal } from "./reveal.tsx";
import { TryQuestion } from "./try-question.tsx";

export const dynamic = "force-static";
export const metadata = { alternates: { canonical: "/" } };

const uk = PACKS["uk-life"];
const total = uk.questions.length;
const free = practiceBank(uk, false).length;
const start = SITE.appUrl || "#get-app";

const icon = (d: ReactNode) => (
  <span className="ico" aria-hidden="true">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{d}</svg>
  </span>
);

const FEATURES = [
  { title: "The real test format", text: "Timed mock tests with 24 questions, 45 minutes and the real pass mark, so test day feels familiar.", icon: icon(<><circle cx="12" cy="13" r="8" /><path d="M12 9v4l2 2M9 2h6" /></>) },
  { title: "Explained in your language", text: "Get it wrong? Read why in Urdu, Hindi, Bengali, Arabic or 7 more languages, with the key English words kept in.", icon: icon(<><path d="M4 5h16v11H9l-5 4z" /><path d="M8 10h8" /></>) },
  { title: "Smart review", text: "Questions you get wrong come back at the right time, until you know them for good.", icon: icon(<><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /></>) },
  { title: "A 'ready to book' score", text: "See how close you are to passing, so you only pay the £50 test fee when you're ready.", icon: icon(<><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></>) },
  { title: "Every chapter covered", text: `${total} original questions so far, written from the official handbook across all five chapters, and growing.`, icon: icon(<><path d="M4 4h12a4 4 0 0 1 4 4v12H8a4 4 0 0 1-4-4z" /><path d="M8 8h8M8 12h6" /></>) },
  { title: "Private by design", text: "No account needed, no ads and no tracking. The AI tutor only runs if you agree.", icon: icon(<><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></>) },
];

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: SITE.name,
    applicationCategory: "EducationalApplication",
    operatingSystem: "iOS, Android, Web",
    description: SITE.description,
    url: SITE.url,
    inLanguage: LANGUAGES.map((l) => l.code),
    offers: [
      { "@type": "Offer", name: "Free", price: "0", priceCurrency: "GBP" },
      { "@type": "Offer", name: "Full access", price: (uk.meta.price.amount / 100).toFixed(2), priceCurrency: "GBP" },
    ],
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  },
];

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Reveal />

      <section className="hero" aria-labelledby="hero-title">
        <span className="bubble" style={{ width: 260, height: 200, right: -60, top: 80 }} />
        <span className="bubble" style={{ width: 180, height: 140, left: -50, bottom: 40 }} />
        <div className="wrap">
          <div>
            <span className="pill"><i />Life in the UK test practice · updated for 2026</span>
            <h1 id="hero-title">The test is in English. <em>Your tutor speaks your language.</em></h1>
            <p className="lede">
              Practise with real-format mock tests in English. Whenever you get one wrong, PassCitizen explains it in Urdu,
              Hindi, Bengali, Punjabi, Arabic or 6 more languages, so you actually understand it.
            </p>
            <div className="ctas">
              <a className="btn btn-primary" href={start}>Start practising free</a>
              <a className="btn btn-ghost" href="#how">See how it works</a>
            </div>
            <ul className="trust">
              <li>Free to start</li>
              <li>One-off £9.99, no subscription</li>
              <li>iPhone, Android and web</li>
            </ul>
          </div>
          <TryQuestion />
        </div>
      </section>

      <div className="marquee" aria-label={`Explanations in ${LANGUAGES.length} languages`}>
        <div className="marquee-track">
          {[0, 1].map((n) => (
            <div key={n} style={{ display: "flex", gap: 42 }} aria-hidden={n === 1} className={n === 1 ? "dup" : undefined}>
              {LANGUAGES.map((l) => <span key={l.code} lang={l.code}>{l.native}</span>)}
            </div>
          ))}
        </div>
      </div>

      <section className="section tint" id="how">
        <div className="wrap">
          <div className="head reveal">
            <span className="eyebrow">How it works</span>
            <h2>Practise in English. Understand in your language.</h2>
            <p>The real test is only in English, so that's how you practise. The explanations are where your own language helps.</p>
          </div>
          <div className="steps reveal">
            <div className="step"><h3>Answer in English</h3><p>Questions look and feel like the real test, chapter by chapter or as a timed mock.</p></div>
            <div className="step"><h3>See why, in your language</h3><p>Tap "Explain" to read why the answer is right, with the English key words kept in.</p></div>
            <div className="step"><h3>Book when you're ready</h3><p>Your readiness score tells you when you're scoring safely above the pass mark.</p></div>
          </div>
        </div>
      </section>

      <section className="section" id="features">
        <div className="wrap">
          <div className="head reveal">
            <span className="eyebrow">What you get</span>
            <h2>Everything you need to prepare with confidence</h2>
          </div>
          <div className="features reveal">
            {FEATURES.map((f) => (
              <div className="feature" key={f.title}>{f.icon}<h3>{f.title}</h3><p>{f.text}</p></div>
            ))}
          </div>
        </div>
      </section>

      <section className="section navy">
        <div className="wrap">
          <div className="head reveal">
            <span className="eyebrow">Why PassCitizen</span>
            <h2>Explained, not just translated</h2>
            <p>Translating a question tells you what it says. PassCitizen helps you understand the answer, and remember it in English.</p>
          </div>
          <div className="compare reveal">
            <div className="col them">
              <h3>A translated question app</h3>
              <ul>
                <li>Shows the question in another language</li>
                <li>You learn the facts in a language the test doesn't use</li>
                <li>Says right or wrong, but rarely why</li>
              </ul>
            </div>
            <div className="col us">
              <h3>PassCitizen</h3>
              <ul>
                <li>Questions stay in English, exactly like the test</li>
                <li>Explains why the right answer is right, in your language</li>
                <li>Keeps the English key words, so you spot them on the day</li>
                <li>Brings back what you got wrong until you know it</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="section tint" id="test">
        <div className="wrap">
          <div className="head reveal">
            <span className="eyebrow">The test at a glance</span>
            <h2>What is the Life in the UK test?</h2>
            <p>
              A 24-question, multiple-choice test about British values, history, traditions and everyday life. Most people
              applying for settlement or British citizenship must pass it. It is taken in English.
            </p>
          </div>
          <div className="facts reveal">
            {TEST_FACTS.map((f) => (
              <div className="fact" key={f.label}><b>{f.value}</b><span>{f.label}</span><small>{f.note}</small></div>
            ))}
          </div>
          <p className="source">
            Book the real test on <a href="https://www.gov.uk/life-in-the-uk-test" rel="noopener">GOV.UK</a>. The test is based on
            the official handbook, <em>Life in the United Kingdom: A Guide for New Residents</em>.
          </p>
        </div>
      </section>

      <section className="section" id="languages">
        <div className="wrap">
          <div className="head reveal">
            <span className="eyebrow">Languages</span>
            <h2>{LANGUAGES.length} languages, and the English you need</h2>
            <p>Choose the language you think in. You can change it any time.</p>
          </div>
          <div className="languages reveal">
            {LANGUAGES.map((l) => (
              <div className="lang" key={l.code}><b lang={l.code}>{l.native}</b><span>{l.name}</span></div>
            ))}
          </div>
        </div>
      </section>

      <section className="section tint" id="pricing">
        <div className="wrap">
          <div className="head reveal">
            <span className="eyebrow">Pricing</span>
            <h2>Start free. Pay once if it helps.</h2>
            <p>One retake of the real test costs £50. Full access costs less than a quarter of that.</p>
          </div>
          <div className="pricing reveal">
            <div className="plan">
              <h3>Free</h3>
              <div className="price">£0</div>
              <ul>
                <li>{free} questions from every chapter</li>
                <li>One full timed mock test</li>
                <li>Explanations in your language</li>
              </ul>
              <a className="btn btn-navy" href={start}>Start free</a>
            </div>
            <div className="plan best">
              <span className="tag">Best value</span>
              <h3>Full access</h3>
              <div className="price">{uk.meta.price.label} <small>one-off</small></div>
              <ul>
                <li>All {total}+ questions, with more added</li>
                <li>Unlimited timed mock tests</li>
                <li>Smart review and readiness score</li>
                <li>No subscription, no ads</li>
              </ul>
              <a className="btn btn-primary" href={start}>Get full access</a>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="faq">
        <div className="wrap">
          <div className="head reveal">
            <span className="eyebrow">Questions</span>
            <h2>Frequently asked questions</h2>
          </div>
          <div className="faq reveal">
            {FAQ.map((f, i) => (
              <details key={f.q} open={i === 0}><summary>{f.q}</summary><p>{f.a}</p></details>
            ))}
          </div>
        </div>
      </section>

      <section className="section navy cta-band" id="get-app">
        <div className="wrap reveal">
          <h2>Pass the Life in the UK test, understanding every answer</h2>
          <p>Free to start on the web. The iPhone and Android apps open in {SITE.launch}.</p>
          <div className="ctas"><a className="btn btn-primary" href={SITE.appUrl || "#pricing"}>Start practising free</a></div>
          <div className="stores" aria-label="App stores">
            <span className="store">Coming {SITE.launch} to the<b>App Store</b></span>
            <span className="store">Coming {SITE.launch} to<b>Google Play</b></span>
          </div>
        </div>
      </section>
    </>
  );
}
