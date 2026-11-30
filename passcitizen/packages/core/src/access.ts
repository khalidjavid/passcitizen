// Free vs full access. One-off purchase per country pack ("Pass Pack"), no subscription.
// Free: every Nth question (all topics covered) and one mock test built from those questions.
// Full: every question and unlimited mock tests. The AI tutor is the same for both.
import { freeSubset, type Progress, type Question } from "./engine.ts";
import type { Pack } from "./index.ts";

export const FREE_MOCKS = 1;

/** Product id to create in App Store Connect and Google Play (non-consumable / one-time product). */
export const storeProductId = (packId: string) => `${packId.replace(/-/g, "_")}_full`;
/** RevenueCat entitlement id that the store product above unlocks. */
export const entitlementId = (packId: string) => `${packId}-full`;

/** Where a purchase came from. "demo" = test unlock while no payment keys are set up (no money taken). */
export type AccessSource = "stripe" | "app-store" | "demo";

export type Access = {
  packId: string;
  source: AccessSource;
  at: number;
  /** Signed receipt from our server for website purchases (lets accounts claim it later). */
  token?: string;
  /** Account id this website purchase has been linked to. */
  claimedBy?: string;
};

export function hasFullAccess(access: Access | null | undefined, packId: string): boolean {
  return !!access && access.packId === packId;
}

/** Questions this learner may practise. */
export function practiceBank(pack: Pack, unlocked: boolean): Question[] {
  return unlocked ? pack.questions : freeSubset(pack.questions, pack.meta.freeEvery);
}

export function mayTakeMock(progress: Progress, unlocked: boolean): boolean {
  return unlocked || progress.mocks.length < FREE_MOCKS;
}

export const UNLOCK_BENEFITS = [
  "Every practice question, across all five topics",
  "Unlimited timed mock tests",
  "Spaced review of the questions you get wrong",
  "One payment. No subscription.",
];

export const DEMO_UNLOCK_NOTE =
  "Demo mode: payments aren't switched on yet, so this unlocks everything without charging you.";
