import { SavedScenario } from "./types";

const SCENARIOS_KEY = "bio_signaling_saved_scenarios_v1";
const ENGINE_URL_KEY = "bio_signaling_engine_url_v1";

/**
 * Local-first zero-cost scenario persistence.
 * Modular adapter boundary so a Firebase Spark (Auth + Firestore) provider can be
 * enabled later via NEXT_PUBLIC_FIREBASE_* env vars without touching billing.
 */
export function isFirebaseSparkConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY &&
      process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID
  );
}

export function loadSavedScenarios(): SavedScenario[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(SCENARIOS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveScenario(
  scenario: Omit<SavedScenario, "id" | "createdAt">
): SavedScenario[] {
  const existing = loadSavedScenarios();
  const next: SavedScenario = {
    ...scenario,
    id: `scn_${Date.now().toString(36)}`,
    createdAt: new Date().toISOString(),
  };
  const updated = [next, ...existing].slice(0, 30);
  if (typeof window !== "undefined") {
    window.localStorage.setItem(SCENARIOS_KEY, JSON.stringify(updated));
  }
  return updated;
}

export function deleteScenario(id: string): SavedScenario[] {
  const updated = loadSavedScenarios().filter((s) => s.id !== id);
  if (typeof window !== "undefined") {
    window.localStorage.setItem(SCENARIOS_KEY, JSON.stringify(updated));
  }
  return updated;
}

export function loadEngineUrl(): string {
  if (typeof window === "undefined") return "";
  return (
    window.localStorage.getItem(ENGINE_URL_KEY) ||
    process.env.NEXT_PUBLIC_API_URL ||
    ""
  );
}

export function saveEngineUrl(url: string): void {
  if (typeof window === "undefined") return;
  const trimmed = url.trim();
  if (!trimmed) {
    window.localStorage.removeItem(ENGINE_URL_KEY);
  } else {
    window.localStorage.setItem(ENGINE_URL_KEY, trimmed);
  }
}
