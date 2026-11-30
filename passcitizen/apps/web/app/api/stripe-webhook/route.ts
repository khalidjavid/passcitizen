// Stripe tells us here when a payment completes. Only accepted with a valid Stripe signature
// (STRIPE_WEBHOOK_SECRET), so nobody else can fake a "paid" event.
// Logged for now; with accounts (Supabase) this records the purchase against the user.
import { stripe } from "../../../lib/payments.ts";

export async function POST(request: Request): Promise<Response> {
  const s = stripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!s || !secret) return Response.json({ error: "Webhook not configured." }, { status: 503 });

  const signature = request.headers.get("stripe-signature");
  if (!signature) return Response.json({ error: "Missing signature." }, { status: 400 });
  const raw = await request.text();
  if (raw.length > 1_000_000) return Response.json({ error: "Too large." }, { status: 413 });

  let event;
  try {
    event = s.webhooks.constructEvent(raw, signature, secret);
  } catch {
    return Response.json({ error: "Invalid signature." }, { status: 400 });
  }

  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    const session = event.data.object;
    if (session.payment_status === "paid") console.info("purchase completed", session.id, session.metadata?.packId);
  }
  return Response.json({ received: true });
}
