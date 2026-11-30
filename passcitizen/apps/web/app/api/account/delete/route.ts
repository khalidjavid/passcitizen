// "Delete my account" (required by Apple guideline 5.1.1(v) and Google Play for apps with sign-in).
// Deletes the sign-in and, through ON DELETE CASCADE, every row the learner has on our database.
import { json, preflight } from "../../../../lib/http.ts";
import { supabaseAdmin, userFromRequest } from "../../../../lib/supabase-admin.ts";

export const OPTIONS = preflight;

export async function POST(request: Request): Promise<Response> {
  const db = supabaseAdmin();
  if (!db) return json(request, { error: "Accounts are not set up yet." }, 503);
  const user = await userFromRequest(request, db);
  if (!user) return json(request, { error: "Please sign in again." }, 401);

  const { error } = await db.auth.admin.deleteUser(user.id);
  if (error) {
    console.error("account delete failed", user.id, error.message);
    return json(request, { error: "Couldn't delete the account. Try again shortly." }, 502);
  }
  console.info("account deleted", user.id);
  return json(request, { deleted: true });
}
