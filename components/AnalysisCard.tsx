"use client";

import { useState } from "react";
import type { AnalysisResult } from "@/lib/types";

interface Props {
  result: AnalysisResult;
  onSave: (result: AnalysisResult) => void;
  onDiscard: () => void;
}

const confidenceStyle: Record<AnalysisResult["confidence"], string> = {
  high: "bg-emerald-100 text-emerald-700",
  medium: "bg-amber-100 text-amber-700",
  low: "bg-rose-100 text-rose-700",
};

function NumberField({
  label,
  value,
  onChange,
  testId,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  testId: string;
}) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-stone-500">{label}</span>
      <input
        type="number"
        min={0}
        value={value}
        data-testid={testId}
        onChange={(e) => onChange(Math.max(0, Number(e.target.value) || 0))}
        className="mt-0.5 w-full rounded-lg border border-stone-300 px-2.5 py-1.5 text-stone-900 focus:border-emerald-500 focus:outline-none"
      />
    </label>
  );
}

export default function AnalysisCard({ result, onSave, onDiscard }: Props) {
  const [edited, setEdited] = useState<AnalysisResult>(result);

  return (
    <section
      className="rounded-2xl border-2 border-emerald-500 bg-white p-5 shadow-lg"
      data-testid="analysis-card"
    >
      <div className="flex items-start justify-between gap-2">
        <input
          value={edited.dishName}
          data-testid="dish-name-input"
          onChange={(e) => setEdited({ ...edited, dishName: e.target.value })}
          className="w-full rounded-lg border border-transparent px-1 text-lg font-semibold text-stone-900 hover:border-stone-300 focus:border-emerald-500 focus:outline-none"
        />
        <span
          className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${confidenceStyle[edited.confidence]}`}
        >
          {edited.confidence} confidence
        </span>
      </div>

      {edited.items.length > 0 && (
        <ul className="mt-3 space-y-1 text-sm text-stone-600">
          {edited.items.map((item, i) => (
            <li key={i} className="flex justify-between">
              <span>{item.name}</span>
              <span className="text-stone-400">{item.calories} kcal</span>
            </li>
          ))}
        </ul>
      )}

      {edited.notes && <p className="mt-3 text-sm italic text-stone-500">{edited.notes}</p>}

      <div className="mt-4 grid grid-cols-4 gap-2">
        <NumberField
          label="Calories"
          value={edited.totalCalories}
          testId="calories-input"
          onChange={(v) => setEdited({ ...edited, totalCalories: v })}
        />
        <NumberField
          label="Protein g"
          value={edited.protein_g}
          testId="protein-input"
          onChange={(v) => setEdited({ ...edited, protein_g: v })}
        />
        <NumberField
          label="Carbs g"
          value={edited.carbs_g}
          testId="carbs-input"
          onChange={(v) => setEdited({ ...edited, carbs_g: v })}
        />
        <NumberField
          label="Fat g"
          value={edited.fat_g}
          testId="fat-input"
          onChange={(v) => setEdited({ ...edited, fat_g: v })}
        />
      </div>

      <div className="mt-5 flex gap-2">
        <button
          type="button"
          onClick={() => onSave(edited)}
          data-testid="save-entry"
          className="flex-1 rounded-xl bg-emerald-600 py-2.5 font-semibold text-white transition active:scale-[0.98]"
        >
          Save to log
        </button>
        <button
          type="button"
          onClick={onDiscard}
          className="rounded-xl border border-stone-300 px-4 py-2.5 font-medium text-stone-600 transition hover:bg-stone-100"
        >
          Discard
        </button>
      </div>
    </section>
  );
}
