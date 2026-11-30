// Accounts: sign in with a one-time code sent by email (no passwords to store or leak),
// then progress and purchases sync across iPhone, Android and the web.
//
// The app uses Supabase with the PUBLIC anon key only. Row-level security on the database means
// a learner can read and write only their own rows (supabase/migrations/0001_accounts.sql).
// Things a learner must not do themselves (record a purchase, delete the sign-in) go through our server.
//
// With no EXPO_PUBLIC_SUPABASE_URL / _ANON_KEY set, accounts run in DEMO mode: sign-in works on this
// device only, the code is always 123456, and nothing leaves the device.
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { isProgress, looksLikeEmail, mergeProgress, type AccessSource } from "@passcitizen/core";
import { billing } from "./billing";
import { store } from "./store";
import { API } from "./tutor";

const URL_ = process.env.EXPO_PUBLIC_SUPABASE_URL;
const ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
export const DEMO_CODE = "123456";
const DEMO_KEY = "pc.demoAccount";

export type AccountUser = { id: string; email: string };
type Result<T = true> = { ok: T } | { error: string };

let client: SupabaseClient | null = null;
function supabase(): SupabaseClient | null {
  if (!URL_ || !ANON_KEY) return null;
  client ??= createClient(URL_, ANON_KEY, {
    auth: { storage: AsyncStorage, persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
  });
  return client;
}

async function accessToken(): Promise<string | null> {
  const { data } = (await supabase()?.auth.getSession()) ?? { data: { session: null } };
  return data.session?.access_token ?? null;
}

async function callServer(path: string, body: unknown = {}): Promise<Record<string, unknown>> {
  const token = await accessToken();
  if (!token) throw new Error("Please sign in again.");
  const res = await fetch(`${API}${path}`, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  });
  const data = (await res.json().catch(() => null)) as Record<string, unknown> | null;
  if (!res.ok) throw new Error(typeof data?.error === "string" ? data.error : `Request failed (${res.status}).`);
  return data ?? {};
}

const friendly = (e: unknown) => (e instanceof Error && e.message ? e.message : "Something went wrong. Check your connection and try again.");

export const account = {
  demo: !URL_ || !ANON_KEY,

  async current(): Promise<AccountUser | null> {
    const sb = supabase();
    if (!sb) {
      const raw = await AsyncStorage.getItem(DEMO_KEY).catch(() => null);
      return raw ? (JSON.parse(raw) as AccountUser) : null;
    }
    const { data } = await sb.auth.getSession();
    const u = data.session?.user;
    return u ? { id: u.id, email: u.email ?? "" } : null;
  },

  async sendCode(email: string): Promise<Result> {
    const e = email.trim().toLowerCase();
    if (!looksLikeEmail(e)) return { error: "Enter a valid email address." };
    const sb = supabase();
    if (!sb) return { ok: true };
    const { error } = await sb.auth.signInWithOtp({ email: e, options: { shouldCreateUser: true } });
    if (error) return { error: error.status === 429 ? "Too many codes requested. Wait a minute and try again." : "Couldn't send the code. Try again." };
    return { ok: true };
  },

  async verifyCode(email: string, code: string): Promise<Result<AccountUser>> {
    const e = email.trim().toLowerCase();
    const c = code.trim();
    if (!/^\d{6,10}$/.test(c)) return { error: "Enter the code from the email." };
    const sb = supabase();
    let user: AccountUser;
    if (!sb) {
      if (c !== DEMO_CODE) return { error: `Demo mode: the code is ${DEMO_CODE}.` };
      user = { id: `demo-${e}`, email: e };
      await AsyncStorage.setItem(DEMO_KEY, JSON.stringify(user));
    } else {
      const { data, error } = await sb.auth.verifyOtp({ email: e, token: c, type: "email" });
      if (error || !data.user) return { error: "That code didn't work. Check it, or ask for a new one." };
      user = { id: data.user.id, email: data.user.email ?? e };
    }
    await billing.identify(sb ? user.id : null);
    return { ok: user };
  },

  async signOut(): Promise<void> {
    const sb = supabase();
    if (sb) await sb.auth.signOut();
    else await AsyncStorage.removeItem(DEMO_KEY);
    await billing.identify(null);
  },

  /** Deletes the account and everything stored with it, plus learning data on this device. */
  async deleteAccount(): Promise<Result> {
    try {
      if (supabase()) {
        await callServer("/api/account/delete");
        await supabase()!.auth.signOut();
      }
      await billing.identify(null);
      await store.deleteAll(); // also removes the demo account
      return { ok: true };
    } catch (e) {
      return { error: friendly(e) };
    }
  },

  /** Two-way sync for one pack: merge account and device progress, pick up purchases. */
  async sync(packId: string): Promise<Result<{ at: number; demo: boolean }>> {
    const sb = supabase();
    if (!sb) return { ok: { at: Date.now(), demo: true } };
    try {
      const { data: s } = await sb.auth.getSession();
      const userId = s.session?.user.id;
      if (!userId) return { error: "Not signed in." };

      // Progress: merge both copies, keep the result on the device and in the account.
      const local = await store.loadProgress(packId);
      const { data: row, error: readErr } = await sb.from("progress").select("data").eq("pack_id", packId).maybeSingle();
      if (readErr) throw new Error("Couldn't reach your account.");
      const merged = row && isProgress(row.data) ? mergeProgress(local, row.data) : local;
      await store.saveProgress(packId, merged);
      const { error: writeErr } = await sb.from("progress").upsert({ user_id: userId, pack_id: packId, data: merged, updated_at: new Date().toISOString() });
      if (writeErr) throw new Error("Couldn't save your progress to your account.");

      // Purchases: link a website purchase made on this device, then load what the account owns.
      const access = await store.loadAccess(packId);
      if (access?.source === "stripe" && access.token && access.claimedBy !== userId) {
        try {
          await callServer("/api/account/claim", { receipt: access.token });
          await store.saveAccess({ ...access, claimedBy: userId });
        } catch {
          // Try again on the next sync.
        }
      }
      const { data: bought } = await sb.from("purchases").select("source").eq("pack_id", packId).maybeSingle();
      if (bought && !access) await store.saveAccess({ packId, source: bought.source as AccessSource, at: Date.now(), claimedBy: userId });
      return { ok: { at: Date.now(), demo: false } };
    } catch (e) {
      return { error: friendly(e) };
    }
  },
};
