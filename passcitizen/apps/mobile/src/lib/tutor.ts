// Client for our own server. The app never talks to the AI provider directly.
// Set EXPO_PUBLIC_API_URL to the deployed website (e.g. https://passcitizen.app) for real builds.
export const API = (process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:3000").replace(/\/$/, "");

export type TutorAnswer = {
  questionId: string;
  language: string;
  explanation: string;
  source: "ai" | "demo" | "built-in";
  notice?: string;
};

export async function askTutor(input: { packId: string; questionId: string; chosen: number[]; language: string; followUp?: string }): Promise<TutorAnswer> {
  const res = await fetch(`${API}/api/tutor`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(input),
  });
  const data = await res.json().catch(() => null);
  if (data && typeof data.explanation === "string") return data as TutorAnswer;
  throw new Error(data?.error ?? `Tutor request failed (${res.status}).`);
}

export async function reportAnswer(input: { packId: string; questionId: string; language: string; reason: string; explanation: string }): Promise<void> {
  const res = await fetch(`${API}/api/report`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw new Error(`Report failed (${res.status}).`);
}
