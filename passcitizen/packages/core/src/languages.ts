// Tutor languages. The question always stays in the exam language (English for
// the UK test); only the explanation is in the learner's language.

export type Language = {
  code: string;
  name: string; // English name, used in the prompt
  native: string; // shown in the picker
  rtl?: boolean;
  promptNote?: string;
};

export const LANGUAGES: Language[] = [
  { code: "en", name: "English", native: "English" },
  { code: "ur", name: "Urdu", native: "اردو", rtl: true },
  { code: "hi", name: "Hindi", native: "हिन्दी" },
  { code: "bn", name: "Bengali", native: "বাংলা" },
  { code: "pa", name: "Punjabi", native: "ਪੰਜਾਬੀ", promptNote: "Write in Gurmukhi script." },
  { code: "ar", name: "Arabic", native: "العربية", rtl: true, promptNote: "Use Modern Standard Arabic." },
  { code: "ml", name: "Malayalam", native: "മലയാളം" },
  { code: "ne", name: "Nepali", native: "नेपाली" },
  { code: "tl", name: "Tagalog", native: "Tagalog" },
  { code: "ro", name: "Romanian", native: "Română" },
  { code: "yue", name: "Cantonese", native: "廣東話", promptNote: "Write in written Cantonese using Traditional Chinese characters." },
];

export function getLanguage(code: string | null | undefined): Language {
  return LANGUAGES.find((l) => l.code === code) ?? LANGUAGES[0];
}
