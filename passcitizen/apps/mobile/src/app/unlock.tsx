import { useEffect, useState } from "react";
import { ActivityIndicator, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { DEMO_UNLOCK_NOTE, getPack, hasFullAccess, practiceBank, UNLOCK_BENEFITS, type Access } from "@passcitizen/core";
import { billing } from "@/lib/billing";
import type { PurchaseResult } from "@/lib/billing-types";
import { account } from "@/lib/account";
import { LegalLinks } from "@/lib/links";
import { store } from "@/lib/store";
import { colors, space } from "@/lib/theme";

const PACK_ID = "uk-life";

export default function Unlock() {
  const pack = getPack(PACK_ID)!;
  const params = useLocalSearchParams<{ session_id?: string; cancelled?: string }>();
  const [access, setAccess] = useState<Access | null>(null);
  const [price, setPrice] = useState(pack.meta.price.label);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(params.cancelled ? "Payment cancelled. You haven't been charged." : null);

  useEffect(() => {
    store.loadAccess(PACK_ID).then(setAccess);
    billing.priceLabel(PACK_ID).then((p) => p && setPrice(p));
  }, []);

  // Back from Stripe on the web: ask our server whether it was really paid.
  useEffect(() => {
    if (!params.session_id) return;
    setBusy(true);
    billing.completeWebCheckout(params.session_id).then(apply).finally(() => setBusy(false));
  }, [params.session_id]);

  async function apply(r: PurchaseResult) {
    if (r.status === "unlocked") {
      const a: Access = { packId: PACK_ID, source: r.source, at: Date.now(), ...(r.token ? { token: r.token } : {}) };
      await store.saveAccess(a);
      setAccess(a);
      setNote(null);
      if (r.token && (await account.current())) account.sync(PACK_ID);
    } else if (r.status === "error") setNote(r.message);
    else if (r.status === "cancelled") setNote("Purchase cancelled. You haven't been charged.");
  }

  async function run(action: () => Promise<PurchaseResult>) {
    setBusy(true);
    setNote(null);
    try {
      await apply(await action());
    } finally {
      setBusy(false);
    }
  }

  const unlocked = hasFullAccess(access, PACK_ID);
  const freeCount = practiceBank(pack, false).length;

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <Text style={styles.kicker}>{pack.meta.name}</Text>
      <Text style={styles.h1}>{unlocked ? "Full access is on" : "Unlock everything"}</Text>

      {unlocked ? (
        <View style={styles.card}>
          <Text style={styles.body}>All {pack.questions.length} questions and unlimited mock tests are unlocked on this device.</Text>
          {access?.source === "demo" && <Text style={styles.small}>Demo unlock: no payment was taken.</Text>}
          <Pressable style={styles.btn} onPress={() => router.replace("/")} accessibilityRole="button">
            <Text style={styles.btnText}>Back to studying</Text>
          </Pressable>
        </View>
      ) : (
        <>
          <Text style={styles.body}>
            The free version has {freeCount} of {pack.questions.length} questions and one mock test.
          </Text>
          <View style={styles.card}>
            {UNLOCK_BENEFITS.map((b) => (
              <Text key={b} style={styles.body}>✓  {b}</Text>
            ))}
          </View>
          {billing.demo && <Text style={styles.demo}>{DEMO_UNLOCK_NOTE}</Text>}
          <Pressable style={[styles.btn, busy && styles.disabled]} disabled={busy} onPress={() => run(() => billing.buy(PACK_ID))} accessibilityRole="button">
            {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Unlock for {price}</Text>}
          </Pressable>
          {Platform.OS !== "web" && (
            // Apple requires a visible way to restore earlier purchases.
            <Pressable onPress={() => run(() => billing.restore(PACK_ID))} disabled={busy} accessibilityRole="button">
              <Text style={styles.link}>Restore purchases</Text>
            </Pressable>
          )}
          <Text style={styles.small}>
            {Platform.OS === "web"
              ? "Secure payment by Stripe. We never see your card details."
              : `Paid through your ${Platform.OS === "ios" ? "Apple ID" : "Google Play account"}.`} One-off payment, no subscription.
          </Text>
        </>
      )}
      {note && <Text style={styles.note}>{note}</Text>}
      <LegalLinks />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { padding: space.xl, gap: space.lg, maxWidth: 640, width: "100%", alignSelf: "center" },
  kicker: { color: colors.accent, fontWeight: "700" },
  h1: { fontSize: 28, fontWeight: "800", color: colors.fg },
  card: { backgroundColor: colors.surface, borderRadius: 14, padding: space.lg, gap: space.md },
  body: { fontSize: 16, color: colors.fg, lineHeight: 23 },
  small: { color: colors.muted, fontSize: 13, lineHeight: 19 },
  demo: { color: colors.accent, backgroundColor: colors.accentSoft, borderRadius: 10, padding: space.md, fontSize: 14, lineHeight: 20 },
  note: { color: colors.bad, fontSize: 14, fontWeight: "600" },
  btn: { backgroundColor: colors.accent, borderRadius: 12, paddingVertical: 15, alignItems: "center", minHeight: 52, justifyContent: "center" },
  disabled: { opacity: 0.6 },
  btnText: { color: "#fff", fontWeight: "700", fontSize: 16 },
  link: { color: colors.accent, fontWeight: "700", fontSize: 16, textAlign: "center", textDecorationLine: "underline" },
});
