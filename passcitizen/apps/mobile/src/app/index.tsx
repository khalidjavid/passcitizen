import { useCallback, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { router, useFocusEffect } from "expo-router";
import { dueQuestions, emptyProgress, getLanguage, getPack, hasFullAccess, practiceBank, readiness, type Access, type Progress } from "@passcitizen/core";
import { account } from "@/lib/account";
import { store } from "@/lib/store";
import { colors, space } from "@/lib/theme";

const PACK_ID = "uk-life";

export default function Home() {
  const pack = getPack(PACK_ID)!;
  const [progress, setProgress] = useState<Progress>(emptyProgress());
  const [lang, setLang] = useState("en");
  const [access, setAccess] = useState<Access | null>(null);
  const [signedIn, setSignedIn] = useState<boolean | null>(null);

  useFocusEffect(
    useCallback(() => {
      const load = () => {
        store.loadProgress(PACK_ID).then(setProgress);
        store.loadAccess(PACK_ID).then(setAccess);
      };
      load();
      store.loadLanguage().then(setLang);
      // Signed in: merge with the account in the background, then show the merged result.
      account.current().then((u) => {
        setSignedIn(!!u);
        if (u && !account.demo) account.sync(PACK_ID).then((r) => "ok" in r && load());
      });
    }, []),
  );

  const r = readiness(pack.questions, progress, pack.meta.mock);
  const unlocked = hasFullAccess(access, PACK_ID);
  const due = dueQuestions(practiceBank(pack, unlocked), progress, Date.now()).length;

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <Text style={styles.kicker}>{pack.meta.name}</Text>
      <Text style={styles.h1}>
        {lang === "en"
          ? "Practise for the real test, one question at a time."
          : `Practise in English. Understand in ${getLanguage(lang).name}.`}
      </Text>

      <View style={styles.card}>
        <Text style={styles.label}>Readiness</Text>
        <Text style={styles.big}>{r.score}%</Text>
        <Text style={styles.muted}>{r.advice}</Text>
        <Text style={styles.small}>
          Seen {Math.round(r.coverage * 100)}% of {pack.questions.length} questions
          {due > 0 ? ` · ${due} due for review` : ""}
        </Text>
      </View>

      <Pressable style={styles.btn} onPress={() => router.push("/practice")} accessibilityRole="button">
        <Text style={styles.btnText}>Start practice</Text>
      </Pressable>
      <Pressable style={[styles.btn, styles.ghost]} onPress={() => router.push("/mock")} accessibilityRole="button">
        <Text style={[styles.btnText, styles.ghostText]}>Take a mock test</Text>
      </Pressable>
      {!unlocked && (
        <Pressable style={styles.unlock} onPress={() => router.push("/unlock")} accessibilityRole="button">
          <Text style={styles.unlockTitle}>Unlock all {pack.questions.length} questions · {pack.meta.price.label}</Text>
          <Text style={styles.small}>Free: {practiceBank(pack, false).length} questions and one mock test. One payment, no subscription.</Text>
        </Pressable>
      )}
      <Pressable style={[styles.btn, styles.ghost]} onPress={() => router.push("/settings")} accessibilityRole="button">
        <Text style={[styles.btnText, styles.ghostText]}>Language and settings</Text>
      </Pressable>

      {signedIn === false && (
        <Pressable onPress={() => router.push("/account")} accessibilityRole="button">
          <Text style={styles.signin}>Sign in to save your progress across devices</Text>
        </Pressable>
      )}

      <Text style={styles.small}>
        Independent study app. Not affiliated with the Home Office. Questions are original and based on the official handbook.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { padding: space.xl, gap: space.lg, maxWidth: 640, width: "100%", alignSelf: "center" },
  kicker: { color: colors.accent, fontWeight: "700" },
  h1: { fontSize: 28, fontWeight: "800", color: colors.fg, lineHeight: 34 },
  card: { backgroundColor: colors.surface, borderRadius: 14, padding: space.lg, gap: space.sm },
  label: { color: colors.muted, fontWeight: "600" },
  big: { fontSize: 40, fontWeight: "800", color: colors.accent },
  muted: { color: colors.muted, fontSize: 15 },
  small: { color: colors.muted, fontSize: 13 },
  btn: { backgroundColor: colors.accent, borderRadius: 12, paddingVertical: 15, alignItems: "center" },
  btnText: { color: "#fff", fontWeight: "700", fontSize: 16 },
  ghost: { backgroundColor: "transparent", borderWidth: 2, borderColor: colors.accent },
  ghostText: { color: colors.accent },
  signin: { color: colors.accent, fontWeight: "700", fontSize: 15, textAlign: "center", textDecorationLine: "underline" },
  unlock: { borderRadius: 12, padding: space.lg, gap: 4, backgroundColor: colors.accentSoft },
  unlockTitle: { color: colors.accent, fontWeight: "800", fontSize: 16 },
});
