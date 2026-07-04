"use client";

import { useSyncExternalStore } from "react";
import { getEntries, subscribeEntries, toLocalDate } from "./storage";
import type { FoodEntry } from "./types";

const EMPTY: FoodEntry[] = [];

/** Entries from localStorage; re-renders on add/delete and cross-tab changes. */
export function useEntries(): FoodEntry[] {
  return useSyncExternalStore(subscribeEntries, getEntries, () => EMPTY);
}

/** Today's local date (YYYY-MM-DD), hydration-safe ("" on the server render). */
export function useToday(): string {
  return useSyncExternalStore(
    () => () => {},
    () => toLocalDate(Date.now()),
    () => "",
  );
}
