import { useEffect, useMemo, useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import {
  AI_CONSENT_VERSION, AI_DISCLOSURE, emptyProgress, getPack, isCorrect, isMulti, mayUseLiveAi,
  needsConsentPrompt, optionOrder, rng, shuffle, updateQuestion, type AiConsent, type Progress,
} from "@passcitizen/core";
import { store } from "@/lib/store";
import { colors, space } from "@/lib/theme";

const PACK_ID = "uk-life";

export default function Practice() {
  const pack = getPack(PACK_ID)!;
  const queue = useMemo(() => shuffle(pack.questions, rng(Date.now())), [pack]);
  const [i, setI] = useState(0);
  const [chosen, setChosen] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const [progress, setProgress] = useState<Progress>(emptyProgress());
  const [consent, setConsent] = useState<AiConsent | null>(null);
  const [askConsent, setAskConsent] = useState(false);
  const [tutorNote, setTutorNote] = useState<string | null>(null);

  useEffect(() => {
    store.loadProgress(PACK_ID).then(setProgress);
    store.loadConsent().then(setConsent);
  }, []);

  const q = queue[i % queue.length];
  const order = useMemo(() => optionOrder(q, rng(i + 1)), [q, i]);
  const multi = isMulti(q);
  const right = checked && isCorrect(q, chosen);

  function toggle(idx: number) {
    if (checked) return;
    if (!multi) return setChosen([idx]);
    setChosen((c) => (c.includes(idx) ? c.filter((x) => x !== idx) : c.length < 2 ? [...c, idx] : c));
  }

  function check() {
    const ok = isCorrect(q, chosen);
    const next: Progress = {
      ...progress,
      questions: { ...progress.questions, [q.id]: updateQuestion(progress.questions[q.id], ok, Date.now()) },
    };
    setProgress(next);
    store.saveProgress(PACK_ID, next);
    setChecked(true);
  }

  function nextQuestion() {
    setI((n) => n + 1);
    setChosen([]);
    setChecked(false);
    setTutorNote(null);
  }

  function askTutor() {
    if (needsConsentPrompt(consent)) return setAskConsent(true);
    if (!mayUseLiveAi(consent)) return setTutorNote(AI_DISCLOSURE.declinedNote);
    // The live tutor call goes to our own server (apps/web /api/tutor), never straight to the AI provider.
    setTutorNote("Live tutor answers connect in the next build step.");
  }

  function decide(allowed: boolean) {
    const c = { version: AI_CONSENT_VERSION, allowed, at: Date.now() };
    setConsent(c);
    store.saveConsent(c);
    setAskConsent(false);
    setTutorNote(allowed ? "Live tutor answers connect in the next build step." : AI_DISCLOSURE.declinedNote);
  }

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <Text style={styles.meta}>
        {pack.meta.topics.find((t) => t.id === q.topic)?.name} · question {i + 1}
      </Text>
      <Text style={styles.q}>{q.q}</Text>
      {multi && <Text style={styles.hint}>Choose two answers.</Text>}

      <View style={styles.options}>
        {order.map((idx) => {
          const picked = chosen.includes(idx);
          const isAnswer = q.answer.includes(idx);
          const state = !checked ? (picked ? styles.picked : null) : isAnswer ? styles.right : picked ? styles.wrong : null;
          return (
            <Pressable
              key={idx}
              onPress={() => toggle(idx)}
              style={[styles.opt, state]}
              accessibilityRole={multi ? "checkbox" : "radio"}
              accessibilityState={{ checked: picked, disabled: checked }}
            >
              <Text style={styles.optText}>{q.options[idx]}</Text>
            </Pressable>
          );
        })}
      </View>

      {!checked ? (
        <Pressable
          style={[styles.btn, chosen.length !== q.answer.length && styles.disabled]}
          disabled={chosen.length !== q.answer.length}
          onPress={check}
          accessibilityRole="button"
        >
          <Text style={styles.btnText}>Check answer</Text>
        </Pressable>
      ) : (
        <View style={styles.feedback}>
          <Text style={[styles.verdict, { color: right ? colors.good : colors.bad }]}>{right ? "Correct" : "Not quite"}</Text>
          <Text style={styles.explain}>{q.explain}</Text>
          <Pressable onPress={askTutor} accessibilityRole="button">
            <Text style={styles.link}>Explain in my language</Text>
          </Pressable>
          {tutorNote && <Text style={styles.small}>{tutorNote}</Text>}
          <Pressable style={styles.btn} onPress={nextQuestion} accessibilityRole="button">
            <Text style={styles.btnText}>Next question</Text>
          </Pressable>
        </View>
      )}

      <Modal visible={askConsent} transparent animationType="fade" onRequestClose={() => setAskConsent(false)}>
        <View style={styles.backdrop}>
          <View style={styles.sheet}>
            <Text style={styles.sheetTitle}>{AI_DISCLOSURE.title}</Text>
            <Text style={styles.explain}>{AI_DISCLOSURE.body}</Text>
            <Pressable style={styles.btn} onPress={() => decide(true)} accessibilityRole="button">
              <Text style={styles.btnText}>{AI_DISCLOSURE.allow}</Text>
            </Pressable>
            <Pressable style={[styles.btn, styles.ghost]} onPress={() => decide(false)} accessibilityRole="button">
              <Text style={[styles.btnText, { color: colors.accent }]}>{AI_DISCLOSURE.decline}</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { padding: space.xl, gap: space.lg, maxWidth: 640, width: "100%", alignSelf: "center" },
  meta: { color: colors.muted, fontWeight: "600", fontSize: 13 },
  q: { fontSize: 20, fontWeight: "700", color: colors.fg, lineHeight: 27 },
  hint: { color: colors.accent, fontWeight: "600" },
  options: { gap: space.sm },
  opt: { borderWidth: 1.5, borderColor: colors.line, borderRadius: 12, padding: space.md },
  optText: { fontSize: 16, color: colors.fg },
  picked: { borderColor: colors.accent, backgroundColor: colors.accentSoft },
  right: { borderColor: colors.good, backgroundColor: colors.goodSoft },
  wrong: { borderColor: colors.bad, backgroundColor: colors.badSoft },
  btn: { backgroundColor: colors.accent, borderRadius: 12, paddingVertical: 15, alignItems: "center" },
  disabled: { opacity: 0.4 },
  btnText: { color: "#fff", fontWeight: "700", fontSize: 16 },
  ghost: { backgroundColor: "transparent", borderWidth: 2, borderColor: colors.accent },
  feedback: { gap: space.md },
  verdict: { fontSize: 18, fontWeight: "800" },
  explain: { fontSize: 16, color: colors.fg, lineHeight: 23 },
  link: { color: colors.accent, fontWeight: "700", fontSize: 16, textDecorationLine: "underline" },
  small: { color: colors.muted, fontSize: 14 },
  backdrop: { flex: 1, backgroundColor: "rgba(16,21,31,0.55)", justifyContent: "center", padding: space.xl },
  sheet: { backgroundColor: colors.bg, borderRadius: 18, padding: space.xl, gap: space.md, maxWidth: 480, width: "100%", alignSelf: "center" },
  sheetTitle: { fontSize: 20, fontWeight: "800", color: colors.fg },
});
