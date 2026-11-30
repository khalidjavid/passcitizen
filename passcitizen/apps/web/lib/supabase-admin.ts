// Server-only Supabase client with the service role key. It bypasses row-level security, so it is
// used only for things a learner must not do themselves: recording purchases and deleting accounts.
// NEVER import this from the app, and never expose SUPABASE_SERVICE_ROLE_KEY.
import { createClient, type SupabaseClient, type User } from "@supabase/supabase-js";

let admin: SupabaseClient | null = null;

/** null = accounts not set up yet (demo mode). */
export function supabaseAdmin(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  admin ??= createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  return admin;
}

/** The signed-in user behind "Authorization: Bearer <access token>", checked with Supabase. */
export async function userFromRequest(request: Request, db: SupabaseClient): Promise<User | null> {
  const header = request.headers.get("authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
  if (!token || token.length > 4_000) return null;
  const { data, error } = await db.auth.getUser(token);
  return error ? null : data.user;
}
