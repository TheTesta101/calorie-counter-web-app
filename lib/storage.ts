import type { AnalysisResult, DayLog, FoodEntry } from "./types";

const STORAGE_KEY = "calorie-tracker-entries";

// --- external store plumbing (for useSyncExternalStore) ---

const listeners = new Set<() => void>();

export function subscribeEntries(callback: () => void): () => void {
  listeners.add(callback);
  // Pick up changes made in other tabs too
  window.addEventListener("storage", callback);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", callback);
  };
}

function notify() {
  for (const listener of listeners) listener();
}

// Snapshot must be referentially stable between changes, so cache by raw string.
let cachedRaw: string | null | undefined = undefined;
let cachedEntries: FoodEntry[] = [];

export function getEntries(): FoodEntry[] {
  if (typeof window === "undefined") return [];
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    try {
      const parsed = raw ? JSON.parse(raw) : [];
      cachedEntries = Array.isArray(parsed) ? (parsed as FoodEntry[]) : [];
    } catch {
      cachedEntries = [];
    }
  }
  return cachedEntries;
}

function saveEntries(entries: FoodEntry[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  notify();
}

// --- mutations ---

export function addEntry(result: AnalysisResult): FoodEntry {
  const entry: FoodEntry = {
    ...result,
    id: crypto.randomUUID(),
    timestamp: Date.now(),
  };
  saveEntries([...getEntries(), entry]);
  return entry;
}

export function deleteEntry(id: string) {
  saveEntries(getEntries().filter((e) => e.id !== id));
}

// --- derivations ---

export function toLocalDate(timestamp: number): string {
  const d = new Date(timestamp);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function entriesForDay(entries: FoodEntry[], date: string): FoodEntry[] {
  return entries
    .filter((e) => toLocalDate(e.timestamp) === date)
    .sort((a, b) => b.timestamp - a.timestamp);
}

export function aggregateByDay(entries: FoodEntry[]): DayLog[] {
  const byDay = new Map<string, DayLog>();
  for (const e of entries) {
    const date = toLocalDate(e.timestamp);
    const day = byDay.get(date) ?? {
      date,
      calories: 0,
      protein_g: 0,
      carbs_g: 0,
      fat_g: 0,
      entryCount: 0,
    };
    day.calories += e.totalCalories;
    day.protein_g += e.protein_g;
    day.carbs_g += e.carbs_g;
    day.fat_g += e.fat_g;
    day.entryCount += 1;
    byDay.set(date, day);
  }
  return [...byDay.values()].sort((a, b) => b.date.localeCompare(a.date));
}
