// One source of truth for what we tell users about the AI tutor. The iOS,
// Android and web apps all show this exact text, so the consent screen, the
// privacy policy and the App Store privacy label can never drift apart.
// Apple App Review Guideline 5.1.2(i): disclose where personal data goes,
// including third-party AI, and get explicit permission first.

export const AI_PROVIDER = "Anthropic (Claude)";

/** Bump this when the disclosure text changes: users are asked again. */
export const AI_CONSENT_VERSION = 1;

export const AI_DISCLOSURE = {
  title: "Ask the AI tutor?",
  body:
    "Live tutor questions are answered by an AI service from " +
    AI_PROVIDER +
    ". To answer, we send it the practice question, the answer you chose, " +
    "what you type to the tutor and your chosen language. We never send your " +
    "name, email or payment details. You can turn this off at any time in Settings.",
  allow: "Allow",
  decline: "No thanks",
  declinedNote:
    "You can still use every practice question, mock test and pre-written explanation. Only live tutor questions are off.",
  label: "AI-generated. May contain mistakes.",
} as const;

/** Data fields that may leave the device for the AI. Nothing else is allowed. */
export const AI_ALLOWED_FIELDS = ["packId", "questionId", "chosen", "language", "followUp"] as const;

export type AiConsent = { version: number; allowed: boolean; at: number };

export function needsConsentPrompt(stored: AiConsent | null | undefined): boolean {
  return !stored || stored.version !== AI_CONSENT_VERSION;
}

export function mayUseLiveAi(stored: AiConsent | null | undefined): boolean {
  return !!stored && stored.version === AI_CONSENT_VERSION && stored.allowed;
}
