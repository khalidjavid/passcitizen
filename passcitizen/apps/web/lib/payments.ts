// Website payments (Stripe) and signed purchase receipts.
// Phones use Apple / Google billing through RevenueCat instead (store rules), never Stripe.
import { createHmac, timingSafeEqual } from "node:crypto";
import Stripe from "stripe";

let stripeClient: Stripe | null = null;

/** null = no Stripe key yet, so checkout runs in demo mode (nothing is charged). */
export function stripe(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  stripeClient ??= new Stripe(key);
  return stripeClient;
}

// Receipt token: "<packId>.<stripeSessionId>.<issuedAt>.<hmac>". Lets a future account
// claim a website purchase, and lets the server check it without a database lookup.
export function signReceipt(packId: string, sessionId: string, issuedAt = Date.now()): string | undefined {
  const secret = process.env.ENTITLEMENT_SECRET;
  if (!secret) return undefined;
  const payload = `${packId}.${sessionId}.${issuedAt}`;
  return `${payload}.${createHmac("sha256", secret).update(payload).digest("base64url")}`;
}

export function verifyReceipt(token: string): { packId: string; sessionId: string; issuedAt: number } | null {
  const secret = process.env.ENTITLEMENT_SECRET;
  const parts = token.split(".");
  if (!secret || parts.length !== 4) return null;
  const [packId, sessionId, issuedAt, mac] = parts;
  const expected = createHmac("sha256", secret).update(`${packId}.${sessionId}.${issuedAt}`).digest();
  const given = Buffer.from(mac, "base64url");
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  return { packId, sessionId, issuedAt: Number(issuedAt) };
}
