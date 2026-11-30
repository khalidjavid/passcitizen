import { LANGUAGES, PACKS } from "@passcitizen/core";

// Marketing home page. Pre-rendered at build time and served from the CDN,
// so it stays fast under any amount of ad traffic.
export const dynamic = "force-static";

export default function Home() {
  const uk = PACKS["uk-life"];
  return (
    <main style={{ maxWidth: 720, margin: "0 auto", padding: "48px 20px", display: "grid", gap: 16 }}>
      <p style={{ color: "#17407a", fontWeight: 700, margin: 0 }}>{uk.meta.name}</p>
      <h1 style={{ fontSize: "2.4rem", lineHeight: 1.1, margin: 0 }}>The test is in English. Your tutor speaks your language.</h1>
      <p style={{ color: "#566074", fontSize: "1.1rem", margin: 0 }}>
        {uk.questions.length} practice questions so far, real {uk.meta.mock.questions}-question mock tests, and explanations in{" "}
        {LANGUAGES.length} languages. Available on iPhone, Android and the web.
      </p>
      <p style={{ color: "#566074", fontSize: "0.85rem", margin: 0 }}>
        Independent study app. Not affiliated with the Home Office. <a href="/privacy" style={{ color: "#17407a" }}>Privacy</a> ·{" "}
        <a href="/terms" style={{ color: "#17407a" }}>Terms</a>
      </p>
    </main>
  );
}
