import { useEffect, useMemo, useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import {
  buildMock, emptyProgress, getPack, hasFullAccess, isCorrect, isMulti, mayTakeMock, optionOrder, practiceBank, rng, updateQuestion,
  type Progress, type Question,
} from "@passcitizen/core";
import { store } from "@/lib/store";
import { colors, space } from "@/lib/theme";

const PACK_ID = "uk-life";

type Phase = "intro" | "running" | "results";

function clock(ms: number): string {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export default function Mock() {
  const pack = getPack(PACK_ID)!;
  const format = pack.meta.mock;
  const [phase, setPhase] = useState<Phase>("intro");
  const [seed, setSeed] = useState(() => Date.now());
  const [unlocked, setUnlocked] = useState(false);
  const [allowed, setAllowed] = useState<boolean | null>(null);
  const questions = useMemo(() => buildMock(practiceBank(pack, unlocked), format.questions, rng(seed)), [pack, format, seed, unlocked]);
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number[]>>({});
  const [endsAt, setEndsAt] = useState(0);
  const [now, setNow] = useState(Date.now());
  const [confirmFinish, setConfirmFinish] = useState(false);
  const [score, setScore] = useState(0);
  const finished = useRef(false);

  useEffect(() => {
    Promise.all([store.loadAccess(PACK_ID), store.loadProgress(PACK_ID)]).then(([a, p]) => {
      const full = hasFullAccess(a, PACK_ID);
      setUnlocked(full);
      setAllowed(mayTakeMock(p, full));
    });
  }, []);

  // Countdown. Time running out submits the test, as in the real exam.
  useEffect(() => {
    if (phase !== "running") return;
    const t = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(t);
  }, [phase]);
  useEffect(() => {
    if (phase === "running" && now >= endsAt) finish();
  });

  function start() {
    setSeed(Date.now());
    setAnswers({});
    setI(0);
    setConfirmFinish(false);
    finished.current = false;
    setEndsAt(Date.now() + format.minutes * 60_000);
    setNow(Date.now());
    setPhase("running");
  }

  async function finish() {
    if (finished.current) return;
    finished.current = true;
    const at = Date.now();
    const correct = questions.filter((q) => isCorrect(q, answers[q.id] ?? [])).length;
    const prev: Progress = await store.loadProgress(PACK_ID).catch(() => emptyProgress());
    const qs = { ...prev.questions };
    for (const q of questions) qs[q.id] = updateQuestion(qs[q.id], isCorrect(q, answers[q.id] ?? []), at);
    await store.saveProgress(PACK_ID, { questions: qs, mocks: [...prev.mocks, { at, score: correct, total: questions.length }] });
    setScore(correct);
    setAllowed(unlocked);
    setPhase("results");
  }

  if (phase === "intro" && allowed === null) return null;
  if (phase === "intro" && !allowed) {
    return (
      <ScrollView contentContainerStyle={styles.page}>
        <Text style={styles.h1}>Mock test</Text>
        <Text style={styles.muted}>You've used your free mock test. Unlock full access for unlimited mock tests drawn from every question.</Text>
        <Pressable style={styles.btn} onPress={() => router.push("/unlock")} accessibilityRole="button">
          <Text style={styles.btnText}>See full access</Text>
        </Pressable>
        <Pressable style={[styles.btn, styles.ghost]} onPress={() => router.back()} accessibilityRole="button">
          <Text style={[styles.btnText, { color: colors.accent }]}>Back</Text>
        </Pressable>
      </ScrollView>
    );
  }

  if (phase === "intro") {
    return (
      <ScrollView contentContainerStyle={styles.page}>
        <Text style={styles.h1}>Mock test</Text>
        <View style={styles.card}>
          <Text style={styles.fact}>{format.questions} questions</Text>
          <Text style={styles.fact}>{format.minutes} minutes</Text>
          <Text style={styles.fact}>Pass mark: {format.passMark} correct</Text>
        </View>
        <Text style={styles.muted}>
          Like the real test, you won't see answers until the end. You can go back and change answers before you finish.
        </Text>
        <Pressable style={styles.btn} onPress={start} accessibilityRole="button">
          <Text style={styles.btnText}>Start mock test</Text>
        </Pressable>
      </ScrollView>
    );
  }

  if (phase === "results") {
    const passed = score >= format.passMark;
    const wrong = questions.filter((q) => !isCorrect(q, answers[q.id] ?? []));
    return (
      <ScrollView contentContainerStyle={styles.page}>
        <Text style={[styles.verdict, { color: passed ? colors.good : colors.bad }]}>{passed ? "Pass" : "Not a pass yet"}</Text>
        <Text style={styles.big}>
          {score} / {questions.length}
        </Text>
        <Text style={styles.muted}>The pass mark is {format.passMark}. Questions you missed come back in your review.</Text>
        {wrong.length > 0 && <Text style={styles.h2}>Questions to review</Text>}
        {wrong.map((q) => (
          <View key={q.id} style={styles.review}>
            <Text style={styles.reviewQ}>{q.q}</Text>
            <Text style={styles.reviewA}>Answer: {q.answer.map((a) => q.options[a]).join(" and ")}</Text>
            <Text style={styles.muted}>{q.explain}</Text>
          </View>
        ))}
        {allowed ? (
          <Pressable style={styles.btn} onPress={start} accessibilityRole="button">
            <Text style={styles.btnText}>Take another mock</Text>
          </Pressable>
        ) : (
          <Pressable style={styles.btn} onPress={() => router.push("/unlock")} accessibilityRole="button">
            <Text style={styles.btnText}>Unlock unlimited mock tests</Text>
          </Pressable>
        )}
        <Pressable style={[styles.btn, styles.ghost]} onPress={() => router.back()} accessibilityRole="button">
          <Text style={[styles.btnText, styles.ghostText]}>Back to home</Text>
        </Pressable>
      </ScrollView>
    );
  }

  const q: Question = questions[i];
  const chosen = answers[q.id] ?? [];
  const multi = isMulti(q);
  const order = optionOrder(q, rng(seed + i));
  const answered = questions.filter((x) => (answers[x.id] ?? []).length === x.answer.length).length;
  const left = endsAt - now;

  function toggle(idx: number) {
    const cur = answers[q.id] ?? [];
    const next = !multi ? [idx] : cur.includes(idx) ? cur.filter((x) => x !== idx) : cur.length < 2 ? [...cur, idx] : cur;
    setAnswers({ ...answers, [q.id]: next });
  }

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <View style={styles.bar}>
        <Text style={styles.meta}>
          Question {i + 1} of {questions.length} · {answered} answered
        </Text>
        <Text style={[styles.timer, left < 5 * 60_000 && { color: colors.bad }]} accessibilityLabel={`Time left ${clock(left)}`}>
          {clock(left)}
        </Text>
      </View>
      <Text style={styles.q}>{q.q}</Text>
      {multi && <Text style={styles.hint}>Choose two answers.</Text>}
      <View style={{ gap: space.sm }}>
        {order.map((idx) => (
          <Pressable
            key={idx}
            onPress={() => toggle(idx)}
            style={[styles.opt, chosen.includes(idx) && styles.picked]}
            accessibilityRole={multi ? "checkbox" : "radio"}
            accessibilityState={{ checked: chosen.includes(idx) }}
          >
            <Text style={styles.optText}>{q.options[idx]}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.nav}>
        <Pressable style={[styles.navBtn, i === 0 && styles.disabled]} disabled={i === 0} onPress={() => setI(i - 1)} accessibilityRole="button">
          <Text style={styles.navText}>Back</Text>
        </Pressable>
        {i < questions.length - 1 ? (
          <Pressable style={styles.navBtn} onPress={() => setI(i + 1)} accessibilityRole="button">
            <Text style={styles.navText}>Next</Text>
          </Pressable>
        ) : null}
      </View>

      {!confirmFinish ? (
        <Pressable style={[styles.btn, styles.ghost]} onPress={() => setConfirmFinish(true)} accessibilityRole="button">
          <Text style={[styles.btnText, styles.ghostText]}>Finish test</Text>
        </Pressable>
      ) : (
        <View style={styles.card}>
          <Text style={styles.fact}>
            {answered < questions.length
              ? `You have ${questions.length - answered} unanswered question(s). Finish anyway?`
              : "Finish and see your score?"}
          </Text>
          <Pressable style={styles.btn} onPress={finish} accessibilityRole="button">
            <Text style={styles.btnText}>Finish and see score</Text>
          </Pressable>
          <Pressable onPress={() => setConfirmFinish(false)} accessibilityRole="button">
            <Text style={styles.link}>Keep going</Text>
          </Pressable>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { padding: space.xl, gap: space.lg, maxWidth: 640, width: "100%", alignSelf: "center" },
  h1: { fontSize: 28, fontWeight: "800", color: colors.fg },
  h2: { fontSize: 18, fontWeight: "800", color: colors.fg, marginTop: space.md },
  card: { backgroundColor: colors.surface, borderRadius: 14, padding: space.lg, gap: space.sm },
  fact: { fontSize: 17, fontWeight: "600", color: colors.fg },
  muted: { color: colors.muted, fontSize: 15, lineHeight: 21 },
  bar: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  meta: { color: colors.muted, fontWeight: "600", fontSize: 13 },
  timer: { fontSize: 18, fontWeight: "800", color: colors.accent, fontVariant: ["tabular-nums"] },
  q: { fontSize: 20, fontWeight: "700", color: colors.fg, lineHeight: 27 },
  hint: { color: colors.accent, fontWeight: "600" },
  opt: { borderWidth: 1.5, borderColor: colors.line, borderRadius: 12, padding: space.md },
  picked: { borderColor: colors.accent, backgroundColor: colors.accentSoft },
  optText: { fontSize: 16, color: colors.fg },
  nav: { flexDirection: "row", justifyContent: "space-between", gap: space.md },
  navBtn: { flex: 1, borderRadius: 12, paddingVertical: 13, alignItems: "center", backgroundColor: colors.surface },
  navText: { fontWeight: "700", color: colors.accent, fontSize: 16 },
  disabled: { opacity: 0.4 },
  btn: { backgroundColor: colors.accent, borderRadius: 12, paddingVertical: 15, alignItems: "center" },
  btnText: { color: "#fff", fontWeight: "700", fontSize: 16 },
  ghost: { backgroundColor: "transparent", borderWidth: 2, borderColor: colors.accent },
  ghostText: { color: colors.accent },
  link: { color: colors.accent, fontWeight: "700", fontSize: 16, textAlign: "center" },
  verdict: { fontSize: 22, fontWeight: "800" },
  big: { fontSize: 48, fontWeight: "800", color: colors.fg, fontVariant: ["tabular-nums"] },
  review: { borderTopWidth: 1, borderTopColor: colors.line, paddingTop: space.md, gap: 4 },
  reviewQ: { fontSize: 16, fontWeight: "700", color: colors.fg },
  reviewA: { fontSize: 15, fontWeight: "600", color: colors.good },
});
