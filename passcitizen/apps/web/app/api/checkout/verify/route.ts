// After Stripe sends the buyer back, the app asks here whether that checkout was really paid.
// We ask Stripe directly; the app can't fake it by editing the URL.
import { getPack } from "@passcitizen/core";
import { json, preflight, readJsonObject } from "../../../../lib/http.ts";
import { signReceipt, stripe } from "../../../../lib/payments.ts";

export const OPTIONS = preflight;

export async function POST(request: Request): Promise<Response> {
  const b = await readJsonObject(request, 1_000);
  if (b instanceof Response) return b;
  const sessionId = b.sessionId;
  if (typeof sessionId !== "string" || !/^cs_[A-Za-z0-9_]{10,250}$/.test(sessionId)) return json(request, { error: "Invalid session." }, 400);

  const s = stripe();
  if (!s) return json(request, { error: "Payments are not configured." }, 503);

  try {
    const session = await s.checkout.sessions.retrieve(sessionId);
    const packId = session.metadata?.packId;
    if (session.payment_status !== "paid" || !packId || !getPack(packId)) return json(request, { paid: false });
    return json(request, { paid: true, packId, token: signReceipt(packId, session.id) });
  } catch (err) {
    console.error("checkout verify: Stripe error", err instanceof Error ? err.message : err);
    return json(request, { error: "Couldn't confirm the payment yet. Try again shortly." }, 502);
  }
}
