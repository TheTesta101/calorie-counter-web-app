"use client";

import type { FoodEntry } from "@/lib/types";

interface Props {
  entries: FoodEntry[];
  onDelete: (id: string) => void;
}

function formatTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

export default function EntryList({ entries, onDelete }: Props) {
  if (entries.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-stone-400">
        Nothing logged yet today. Snap your first meal!
      </p>
    );
  }

  return (
    <ul className="space-y-2" data-testid="entry-list">
      {entries.map((entry) => (
        <li
          key={entry.id}
          className="flex items-center gap-3 rounded-xl border border-stone-200 bg-white p-3.5 shadow-sm"
        >
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium text-stone-900">{entry.dishName}</p>
            <p className="text-xs text-stone-500">
              {formatTime(entry.timestamp)} · P {entry.protein_g}g · C {entry.carbs_g}g · F{" "}
              {entry.fat_g}g
            </p>
          </div>
          <span className="whitespace-nowrap font-semibold text-stone-900">
            {entry.totalCalories.toLocaleString()} kcal
          </span>
          <button
            type="button"
            aria-label={`Delete ${entry.dishName}`}
            onClick={() => onDelete(entry.id)}
            className="rounded-lg p-2 text-stone-400 transition hover:bg-stone-100 hover:text-rose-500"
          >
            ✕
          </button>
        </li>
      ))}
    </ul>
  );
}
