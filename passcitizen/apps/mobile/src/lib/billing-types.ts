import type { AccessSource } from "@passcitizen/core";

export type PurchaseResult =
  | { status: "unlocked"; source: AccessSource; token?: string }
  | { status: "redirecting" }
  | { status: "cancelled" }
  | { status: "error"; message: string };

export type Billing = {
  /** true = no payment keys set up yet; buying unlocks for free (test only). */
  demo: boolean;
  /** Localised store price, or null to show the pack's default price. */
  priceLabel(packId: string): Promise<string | null>;
  buy(packId: string): Promise<PurchaseResult>;
  restore(packId: string): Promise<PurchaseResult>;
  /** Web only: confirm a Stripe checkout after Stripe sends the buyer back. */
  completeWebCheckout(sessionId: string): Promise<PurchaseResult>;
  /** Ties store purchases to the signed-in account (null = signed out), so they restore on any device. */
  identify(userId: string | null): Promise<void>;
};
