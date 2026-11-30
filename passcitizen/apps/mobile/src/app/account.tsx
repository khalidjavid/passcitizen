import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { router } from "expo-router";
import { account, DEMO_CODE, type AccountUser } from "@/lib/account";
import { colors, space } from "@/lib/theme";

const PACK_ID = "uk-life";
type Step = "loading" | "email" | "code" | "signed-in";

export default function Account() {
  const [step, setStep] = useState<Step>("loading");
  const [user, setUser] = useState<AccountUser | null>(null);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    account.current().then((u) => {
      setUser(u);
      setStep(u ? "signed-in" : "email");
    });
  }, []);

  async function wrap(fn: () => Promise<void>) {
    setBusy(true);
    setError(null);
    try {
      await fn();
    } finally {
      setBusy(false);
    }
  }

  const sendCode = () =>
    wrap(async () => {
      const r = await account.sendCode(email);
      if ("error" in r) return setError(r.error);
      setCode("");
      setStep("code");
    });

  const verify = () =>
    wrap(async () => {
      const r = await account.verifyCode(email, code);
      if ("error" in r) return setError(r.error);
      setUser(r.ok);
      setStep("signed-in");
      await syncNow();
    });

  async function syncNow() {
    setStatus("Syncing…");
    const r = await account.sync(PACK_ID);
    setStatus("error" in r ? r.error : r.ok.demo ? "Demo mode: progress stays on this device." : "Progress and purchases are up to date.");
  }

  const signOut = () =>
    wrap(async () => {
      await account.signOut();
      setUser(null);
      setStatus(null);
      setStep("email");
    });

  const deleteAccount = () =>
    wrap(async () => {
      const r = await account.deleteAccount();
      if ("error" in r) return setError(r.error);
      router.replace("/");
    });

  if (step === "loading") return null;

  return (
    <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
      {account.demo && (
        <Text style={styles.demo}>
          Demo mode: accounts aren't switched on yet. Sign-in works on this device only, the code is {DEMO_CODE}, and nothing is sent anywhere.
        </Text>
      )}

      {step === "email" && (
        <>
          <Text style={styles.h1}>Save your progress</Text>
          <Text style={styles.body}>Sign in to keep your progress and purchases safe, and to carry on from any phone, tablet or computer.</Text>
          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            textContentType="emailAddress"
            onSubmitEditing={sendCode}
            accessibilityLabel="Email"
          />
          <Pressable style={[styles.btn, busy && styles.disabled]} disabled={busy} onPress={sendCode} accessibilityRole="button">
            {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Email me a sign-in code</Text>}
          </Pressable>
          <Text style={styles.small}>No password needed. We use your email only to sign you in.</Text>
        </>
      )}

      {step === "code" && (
        <>
          <Text style={styles.h1}>Check your email</Text>
          <Text style={styles.body}>We sent a code to {email.trim().toLowerCase()}. Enter it below.</Text>
          <TextInput
            style={[styles.input, styles.code]}
            value={code}
            onChangeText={(t) => setCode(t.replace(/\D/g, ""))}
            placeholder="123456"
            keyboardType="number-pad"
            autoComplete="one-time-code"
            textContentType="oneTimeCode"
            maxLength={10}
            onSubmitEditing={verify}
            accessibilityLabel="Sign-in code"
          />
          <Pressable style={[styles.btn, busy && styles.disabled]} disabled={busy} onPress={verify} accessibilityRole="button">
            {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Sign in</Text>}
          </Pressable>
          <View style={styles.row}>
            <Pressable onPress={sendCode} disabled={busy} accessibilityRole="button"><Text style={styles.link}>Send a new code</Text></Pressable>
            <Pressable onPress={() => setStep("email")} disabled={busy} accessibilityRole="button"><Text style={styles.link}>Change email</Text></Pressable>
          </View>
        </>
      )}

      {step === "signed-in" && user && (
        <>
          <Text style={styles.h1}>Your account</Text>
          <View style={styles.card}>
            <Text style={styles.label}>Signed in as</Text>
            <Text style={styles.body}>{user.email}</Text>
            {status && <Text style={styles.small}>{status}</Text>}
          </View>
          <Pressable style={[styles.btn, busy && styles.disabled]} disabled={busy} onPress={() => wrap(syncNow)} accessibilityRole="button">
            <Text style={styles.btnText}>Sync now</Text>
          </Pressable>
          <Pressable style={[styles.btn, styles.ghost]} disabled={busy} onPress={signOut} accessibilityRole="button">
            <Text style={[styles.btnText, { color: colors.accent }]}>Sign out</Text>
          </Pressable>
          <Text style={styles.small}>Signing out keeps your progress on this device.</Text>

          <View style={styles.danger}>
            <Text style={styles.h3}>Delete account</Text>
            <Text style={styles.small}>
              Permanently deletes your account and everything saved with it, and clears your progress on this device. This can't be undone.
              Purchases made in the App Store or Google Play stay with your Apple ID or Google account and can be restored.
            </Text>
            {!confirmDelete ? (
              <Pressable onPress={() => setConfirmDelete(true)} accessibilityRole="button"><Text style={styles.dangerLink}>Delete my account</Text></Pressable>
            ) : (
              <View style={styles.row}>
                <Pressable onPress={deleteAccount} disabled={busy} accessibilityRole="button"><Text style={styles.dangerLink}>Yes, delete it</Text></Pressable>
                <Pressable onPress={() => setConfirmDelete(false)} accessibilityRole="button"><Text style={styles.link}>Cancel</Text></Pressable>
              </View>
            )}
          </View>
        </>
      )}

      {error && <Text style={styles.error}>{error}</Text>}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { padding: space.xl, gap: space.lg, maxWidth: 640, width: "100%", alignSelf: "center" },
  h1: { fontSize: 26, fontWeight: "800", color: colors.fg },
  h3: { fontSize: 16, fontWeight: "700", color: colors.fg },
  body: { fontSize: 16, color: colors.fg, lineHeight: 23 },
  label: { color: colors.muted, fontWeight: "600" },
  small: { color: colors.muted, fontSize: 14, lineHeight: 20 },
  demo: { color: colors.accent, backgroundColor: colors.accentSoft, borderRadius: 10, padding: space.md, fontSize: 14, lineHeight: 20 },
  input: { borderWidth: 1.5, borderColor: colors.line, borderRadius: 12, padding: space.md, fontSize: 17, color: colors.fg },
  code: { letterSpacing: 6, fontSize: 22, textAlign: "center" },
  card: { backgroundColor: colors.surface, borderRadius: 14, padding: space.lg, gap: space.xs },
  btn: { backgroundColor: colors.accent, borderRadius: 12, paddingVertical: 15, alignItems: "center", minHeight: 52, justifyContent: "center" },
  disabled: { opacity: 0.6 },
  btnText: { color: "#fff", fontWeight: "700", fontSize: 16 },
  ghost: { backgroundColor: "transparent", borderWidth: 2, borderColor: colors.accent },
  row: { flexDirection: "row", gap: space.xl },
  link: { color: colors.accent, fontWeight: "700", fontSize: 15 },
  danger: { gap: space.sm, borderTopWidth: 1, borderTopColor: colors.line, paddingTop: space.lg, marginTop: space.md },
  dangerLink: { color: colors.bad, fontWeight: "700", fontSize: 16 },
  error: { color: colors.bad, fontSize: 14, fontWeight: "600" },
});
