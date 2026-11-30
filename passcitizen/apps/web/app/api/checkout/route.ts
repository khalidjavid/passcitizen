// Starts a website purchase of a Pass Pack with Stripe Checkout (Stripe hosts the card form,
// so card details never touch our server). With no STRIPE_SECRET_KEY it answers { demo: true }
// and the app unlocks in demo mode without charging anything.
import { getPack } from "@passcitizen/core";
import { isAllowedOrigin, json, preflight, readJsonObject } from "../../../lib/http.ts";
import { stripe } from "../../../lib/payments.ts";

export const OPTIONS = preflight;

export async function POST(request: Request): Promise<Response> {
  const b = await readJsonObject(request, 1_000);
  if (b instanceof Response) return b;
  if (Object.keys(b).some((k) => k !== "packId" && k !== "returnOrigin")) return json(request, { error: "Unexpected field." }, 400);
  const pack = typeof b.packId === "string" ? getPack(b.packId) : undefined;
  if (!pack) return json(request, { error: "Unknown pack." }, 400);

  const s = stripe();
  if (!s) return json(request, { demo: true });

  // Send the buyer back to the app they came from, but only to an origin we trust (no open redirect).
  const origin = typeof b.returnOrigin === "string" && isAllowedOrigin(b.returnOrigin) ? b.returnOrigin : process.env.NEXT_PUBLIC_SITE_URL;
  if (!origin) return json(request, { error: "Payments are not configured." }, 503);

  try {
    const session = await s.checkout.sessions.create({
      mode: "payment",
      line_items: [{
        quantity: 1,
        price_data: {
          currency: pack.meta.price.currency,
          unit_amount: pack.meta.price.amount,
          product_data: { name: `PassCitizen: ${pack.meta.name} full access` },
        },
      }],
      metadata: { packId: pack.meta.id },
      success_url: `${origin}/unlock?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/unlock?cancelled=1`,
    });
    return json(request, { url: session.url });
  } catch (err) {
    console.error("checkout: Stripe error", err instanceof Error ? err.message : err);
    return json(request, { error: "Couldn't start the payment. Try again shortly." }, 502);
  }
}
