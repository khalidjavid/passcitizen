// Web build: pays on the website with Stripe Checkout through our server (/api/checkout).
// The server decides demo mode: with no Stripe key it says { demo: true } and nothing is charged.
// (Phones use billing.native.ts instead: Metro picks the .native file on iOS and Android.)
import { API } from "./tutor";
import type { Billing, PurchaseResult } from "./billing-types";

async function post(path: string, body: unknown): Promise<Record<string, unknown>> {
  const res = await fetch(`${API}${path}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const data = (await res.json().catch(() => null)) as Record<string, unknown> | null;
  if (!data) throw new Error(`Request failed (${res.status}).`);
  return data;
}

export const billing: Billing = {
  demo: false, // known only after asking the server; the unlock screen shows the demo note from the reply
  async priceLabel() {
    return null;
  },
  async buy(packId): Promise<PurchaseResult> {
    try {
      const data = await post("/api/checkout", { packId, returnOrigin: globalThis.location?.origin });
      if (data.demo === true) return { status: "unlocked", source: "demo" };
      if (typeof data.url === "string" && data.url.startsWith("https://checkout.stripe.com/")) {
        globalThis.location.assign(data.url);
        return { status: "redirecting" };
      }
      return { status: "error", message: typeof data.error === "string" ? data.error : "Couldn't start the payment." };
    } catch {
      return { status: "error", message: "Couldn't reach the server. Check your connection." };
    }
  },
  async restore() {
    return { status: "error", message: "Website purchases stay unlocked in this browser. Sign in (Settings > Account) to unlock them on every device." };
  },
  async identify() {
    // Website purchases are linked to the account by /api/account/claim instead.
  },
  async completeWebCheckout(sessionId): Promise<PurchaseResult> {
    try {
      const data = await post("/api/checkout/verify", { sessionId });
      if (data.paid === true) return { status: "unlocked", source: "stripe", token: typeof data.token === "string" ? data.token : undefined };
      return { status: "error", message: typeof data.error === "string" ? data.error : "That payment wasn't completed." };
    } catch {
      return { status: "error", message: "Couldn't confirm the payment. Refresh the page to try again." };
    }
  },
};
