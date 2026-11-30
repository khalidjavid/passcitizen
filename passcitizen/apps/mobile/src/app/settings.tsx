import { useCallback, useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { AI_CONSENT_VERSION, AI_DISCLOSURE, LANGUAGES, mayUseLiveAi, type AiConsent } from "@passcitizen/core";
import { router, useFocusEffect } from "expo-router";
import { account, type AccountUser } from "@/lib/account";
import { LegalLinks } from "@/lib/links";
import { store } from "@/lib/store";
import { colors, space } from "@/lib/theme";

export default function Settings() {
  const [lang, setLang] = useState("en");
  const [consent, setConsent] = useState<AiConsent | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleted, setDeleted] = useState(false);
  const [user, setUser] = useState<AccountUser | null>(null);

  useFocusEffect(useCallback(() => {
    account.current().then(setUser);
  }, []));

  useEffect(() => {
    store.loadLanguage().then(setLang);
    store.loadConsent().then(setConsent);
  }, []);

  function pick(code: string) {
    setLang(code);
    store.saveLanguage(code);
  }

  function toggleAi(allowed: boolean) {
    const c = { version: AI_CONSENT_VERSION, allowed, at: Date.now() };
    setConsent(c);
    store.saveConsent(c);
  }

  async function deleteAll() {
    await account.signOut();
    await store.deleteAll();
    setUser(null);
    setLang("en");
    setConsent(null);
    setConfirmDelete(false);
    setDeleted(true);
  }

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <Pressable style={styles.row} onPress={() => router.push("/account")} accessibilityRole="button">
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={styles.h3}>Account</Text>
          <Text style={styles.small}>{user ? `Signed in as ${user.email}` : "Sign in to save your progress and purchases across devices."}</Text>
        </View>
        <Text style={styles.link}>{user ? "Manage" : "Sign in"}</Text>
      </Pressable>

      <Text style={styles.h2}>Explanation language</Text>
      <View style={styles.langs}>
        {LANGUAGES.map((l) => (
          <Pressable
            key={l.code}
            onPress={() => pick(l.code)}
            style={[styles.chip, lang === l.code && styles.chipOn]}
            accessibilityRole="radio"
            accessibilityState={{ checked: lang === l.code }}
            accessibilityLabel={l.name}
          >
            <Text style={[styles.chipText, lang === l.code && styles.chipTextOn]}>{l.native}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.row}>
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={styles.h3}>Live AI tutor</Text>
          <Text style={styles.small}>{AI_DISCLOSURE.body}</Text>
        </View>
        <Switch value={mayUseLiveAi(consent)} onValueChange={toggleAi} accessibilityLabel="Live AI tutor" />
      </View>

      <View style={styles.danger}>
        <Text style={styles.h3}>Delete my data</Text>
        <Text style={styles.small}>Removes your progress, language and AI choice from this device and signs you out here. Your account and purchases are kept.</Text>
        {!confirmDelete ? (
          <Pressable onPress={() => setConfirmDelete(true)} accessibilityRole="button">
            <Text style={styles.dangerLink}>Delete my data</Text>
          </Pressable>
        ) : (
          <View style={{ flexDirection: "row", gap: space.lg }}>
            <Pressable onPress={deleteAll} accessibilityRole="button"><Text style={styles.dangerLink}>Yes, delete everything</Text></Pressable>
            <Pressable onPress={() => setConfirmDelete(false)} accessibilityRole="button"><Text style={styles.link}>Cancel</Text></Pressable>
          </View>
        )}
        {deleted && <Text style={styles.small}>Deleted.</Text>}
      </View>
      <LegalLinks />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { padding: space.xl, gap: space.xl, maxWidth: 640, width: "100%", alignSelf: "center" },
  h2: { fontSize: 20, fontWeight: "800", color: colors.fg },
  h3: { fontSize: 16, fontWeight: "700", color: colors.fg },
  small: { color: colors.muted, fontSize: 14, lineHeight: 20 },
  langs: { flexDirection: "row", flexWrap: "wrap", gap: space.sm },
  chip: { borderWidth: 1.5, borderColor: colors.line, borderRadius: 99, paddingVertical: 8, paddingHorizontal: 14 },
  chipOn: { borderColor: colors.accent, backgroundColor: colors.accentSoft },
  chipText: { fontSize: 15, color: colors.fg },
  chipTextOn: { color: colors.accent, fontWeight: "700" },
  row: { flexDirection: "row", gap: space.md, alignItems: "center" },
  danger: { gap: space.sm, borderTopWidth: 1, borderTopColor: colors.line, paddingTop: space.lg },
  dangerLink: { color: colors.bad, fontWeight: "700", fontSize: 16 },
  link: { color: colors.accent, fontWeight: "700", fontSize: 16 },
});
