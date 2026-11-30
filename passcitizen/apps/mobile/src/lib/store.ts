// On-device storage for progress, language and AI consent. Same code on iOS,
// Android and web (AsyncStorage falls back to localStorage on web).
import AsyncStorage from "@react-native-async-storage/async-storage";
import { emptyProgress, type Access, type AiConsent, type Progress } from "@passcitizen/core";

const KEYS = {
  progress: (packId: string) => `pc.progress.${packId}`,
  language: "pc.language",
  consent: "pc.aiConsent",
  /** Purchase record. Kept by "Delete my data": it is a receipt, not learning data, and deleting it would lose what was paid for. */
  access: (packId: string) => `pcp.access.${packId}`,
};

async function readJson<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

async function writeJson(key: string, value: unknown): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or unavailable: the app keeps working for this session.
  }
}

export const store = {
  loadProgress: (packId: string) => readJson<Progress>(KEYS.progress(packId), emptyProgress()),
  saveProgress: (packId: string, p: Progress) => writeJson(KEYS.progress(packId), p),
  loadLanguage: () => readJson<string>(KEYS.language, "en"),
  saveLanguage: (code: string) => writeJson(KEYS.language, code),
  loadConsent: () => readJson<AiConsent | null>(KEYS.consent, null),
  saveConsent: (c: AiConsent) => writeJson(KEYS.consent, c),
  loadAccess: (packId: string) => readJson<Access | null>(KEYS.access(packId), null),
  saveAccess: (a: Access) => writeJson(KEYS.access(a.packId), a),
  /** "Delete my data": required by both app stores when the app stores user data. */
  deleteAll: async () => {
    const keys = await AsyncStorage.getAllKeys();
    await AsyncStorage.multiRemove(keys.filter((k) => k.startsWith("pc.")));
  },
};
