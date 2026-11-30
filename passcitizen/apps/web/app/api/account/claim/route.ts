// Links a website (Stripe) purchase to the signed-in account, so it unlocks on every device.
// The app sends the signed receipt it got from /api/checkout/verify; we check our own signature,
// so a made-up receipt is refused. Each Stripe payment can belong to one account only.
import { getPack } from "@passcitizen/core";
import { json, preflight, readJsonObject } from "../../../../lib/http.ts";
import { verifyReceipt } from "../../../../lib/payments.ts";
import { supabaseAdmin, userFromRequest } from "../../../../lib/supabase-admin.ts";

export const OPTIONS = preflight;

export async function POST(request: Request): Promise<Response> {
  const db = supabaseAdmin();
  if (!db) return json(request, { error: "Accounts are not set up yet." }, 503);
  const user = await userFromRequest(request, db);
  if (!user) return json(request, { error: "Please sign in again." }, 401);

  const b = await readJsonObject(request, 1_000);
  if (b instanceof Response) return b;
  const receipt = typeof b.receipt === "string" ? verifyReceipt(b.receipt) : null;
  if (!receipt || !getPack(receipt.packId)) return json(request, { error: "Invalid receipt." }, 400);

  const { data: existing, error: readError } = await db.from("purchases").select("user_id").eq("reference", receipt.sessionId).maybeSingle();
  if (readError) return json(request, { error: "Couldn't save the purchase. Try again shortly." }, 502);
  if (existing && existing.user_id !== user.id) return json(request, { error: "This purchase is already linked to another account." }, 409);
  if (existing) return json(request, { claimed: true, packId: receipt.packId });

  const { error } = await db.from("purchases").upsert(
    { user_id: user.id, pack_id: receipt.packId, source: "stripe", reference: receipt.sessionId },
    { onConflict: "user_id,pack_id", ignoreDuplicates: true },
  );
  if (error) {
    console.error("claim failed", user.id, error.message);
    return json(request, { error: "Couldn't save the purchase. Try again shortly." }, 502);
  }
  return json(request, { claimed: true, packId: receipt.packId });
}
