"use client";

import { useState } from "react";
import AnalysisCard from "@/components/AnalysisCard";
import CameraCapture from "@/components/CameraCapture";
import DailySummary from "@/components/DailySummary";
import EntryList from "@/components/EntryList";
import { useEntries, useToday } from "@/lib/hooks";
import { compressImage } from "@/lib/image";
import { addEntry, deleteEntry, entriesForDay } from "@/lib/storage";
import type { AnalysisResult } from "@/lib/types";

export default function LogPage() {
  const entries = useEntries();
  const today = useToday();
  const [analyzing, setAnalyzing] = useState(false);
  const [pending, setPending] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const todayEntries = entriesForDay(entries, today);
  const totals = todayEntries.reduce(
    (acc, e) => ({
      calories: acc.calories + e.totalCalories,
      protein_g: acc.protein_g + e.protein_g,
      carbs_g: acc.carbs_g + e.carbs_g,
      fat_g: acc.fat_g + e.fat_g,
    }),
    { calories: 0, protein_g: 0, carbs_g: 0, fat_g: 0 },
  );

  async function handleCapture(file: File) {
    setError(null);
    setPending(null);
    setAnalyzing(true);
    try {
      const { data, mediaType } = await compressImage(file);
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: data, mediaType }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error ?? `Analysis failed (${res.status})`);
      }
      setPending(json as AnalysisResult);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong analyzing the photo.");
    } finally {
      setAnalyzing(false);
    }
  }

  function handleSave(result: AnalysisResult) {
    addEntry(result);
    setPending(null);
  }

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold">SnapCal</h1>
        <p className="text-sm text-stone-500">Snap it, log it, track it.</p>
      </header>

      <CameraCapture onCapture={handleCapture} disabled={analyzing} />

      {analyzing && (
        <div
          className="flex items-center gap-3 rounded-2xl border border-stone-200 bg-white p-4 text-stone-600"
          data-testid="analyzing-indicator"
        >
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-emerald-600 border-t-transparent" />
          Claude is looking at your food…
        </div>
      )}

      {error && (
        <div
          className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
          data-testid="error-message"
          role="alert"
        >
          {error}
        </div>
      )}

      {pending && (
        <AnalysisCard result={pending} onSave={handleSave} onDiscard={() => setPending(null)} />
      )}

      <DailySummary {...totals} entryCount={todayEntries.length} />

      <section>
        <h2 className="mb-2 text-sm font-medium uppercase tracking-wide text-stone-500">
          Today&apos;s meals
        </h2>
        <EntryList entries={todayEntries} onDelete={deleteEntry} />
      </section>
    </div>
  );
}
