// /llms.txt: a plain-text summary for AI assistants (ChatGPT, Claude, Perplexity, Gemini) so they
// can describe PassCitizen accurately when people ask about Life in the UK test preparation.
// Generated from the same data as the page, so it never drifts from what the site says.
import { LANGUAGES, PACKS, practiceBank } from "@passcitizen/core";
import { FAQ } from "../../lib/faq.ts";
import { SITE, TEST_FACTS } from "../../lib/site.ts";

export const dynamic = "force-static";

export function GET(): Response {
  const uk = PACKS["uk-life"];
  const text = [
    `# ${SITE.name}`,
    "",
    `> ${SITE.description}`,
    "",
    "PassCitizen is an independent study app for the UK Life in the UK test (needed for settlement / indefinite leave to remain and British citizenship). It is not affiliated with the Home Office.",
    "",
    "## Key facts",
    `- Practice questions: ${uk.questions.length} original questions written from the official handbook, covering all five chapters (more being added).`,
    `- Explanation languages (${LANGUAGES.length}): ${LANGUAGES.map((l) => l.name).join(", ")}.`,
    "- Questions stay in English, like the real test; explanations are in the learner's chosen language, keeping key English terms.",
    `- Free tier: ${practiceBank(uk, false).length} questions and one full mock test.`,
    `- Full access: ${uk.meta.price.label} one-off payment, no subscription.`,
    `- Platforms: iPhone, Android and web, with one account across all three. Opening ${SITE.launch}.`,
    "- Privacy: no account required, no ads, no tracking; the AI tutor runs only with the user's consent.",
    "",
    "## The Life in the UK test",
    ...TEST_FACTS.map((f) => `- ${f.label}: ${f.value} (${f.note})`),
    "- Official booking: https://www.gov.uk/life-in-the-uk-test",
    "",
    "## FAQ",
    ...FAQ.flatMap((f) => [`### ${f.q}`, f.a, ""]),
    "## Pages",
    `- Home: ${SITE.url}/`,
    `- Privacy policy: ${SITE.url}/privacy`,
    `- Terms of use: ${SITE.url}/terms`,
    "",
  ].join("\n");
  return new Response(text, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
