// Shared core used by the mobile app (iOS, Android, web) and the website/server.
// Keep this package free of React, browser and server APIs.
import type { PackMeta, Question } from "./engine.ts";
import ukMeta from "../packs/uk-life/pack.json";
import ukQuestions from "../packs/uk-life/questions.json";

export * from "./engine.ts";
export * from "./languages.ts";
export * from "./validate.ts";
export * from "./ai-consent.ts";
export * from "./demo-tutor.ts";
export * from "./access.ts";
export * from "./sync.ts";

export type Pack = { meta: PackMeta; questions: Question[] };

/** Every country pack ships inside ONE app (never one app per country: App Store rule 4.3). */
export const PACKS: Record<string, Pack> = {
  "uk-life": { meta: ukMeta as PackMeta, questions: ukQuestions as Question[] },
};

export function getPack(id: string): Pack | undefined {
  return PACKS[id];
}
