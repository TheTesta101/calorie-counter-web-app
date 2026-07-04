"use client";

import { useState } from "react";
import { aggregateByDay, getEntries } from "@/lib/storage";

/** Minimal markdown renderer for ## headings, - bullets, and **bold**. */
function renderMarkdown(text: string) {
  const blocks: React.ReactNode[] = [];
  let bullets: string[] = [];
  let key = 0;

  const flushBullets = () => {
    if (bullets.length > 0) {
      blocks.push(
        <ul key={key++} className="list-disc space-y-1 pl-5">
          {bullets.map((b, i) => (
            <li key={i}>{renderBold(b)}</li>
          ))}
        </ul>,
      );
      bullets = [];
    }
  };

  const renderBold = (line: string) =>
    line.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
      part.startsWith("**") && part.endsWith("**") ? (
        <strong key={i}>{part.slice(2, -2)}</strong>
      ) : (
        part
      ),
    );

  for (const line of text.split("\n")) {
    const trimmed = line.trim();
    if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
      bullets.push(trimmed.slice(2));
    } else if (trimmed.startsWith("#")) {
      flushBullets();
      blocks.push(
        <h3 key={key++} className="pt-2 font-semibold text-stone-900">
          {trimmed.replace(/^#+\s*/, "")}
        </h3>,
      );
    } else if (trimmed) {
      flushBullets();
      blocks.push(<p key={key++}>{renderBold(trimmed)}</p>);
    }
  }
  flushBullets();
  return blocks;
}

export default function AdvicePage() {
  const [loading, setLoading] = useState(false);
  const [advice, setAdvice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function getAdvice() {
    setLoading(true);
    setError(null);
    setAdvice(null);
    try {
      const entries = getEntries();
      const days = aggregateByDay(entries).slice(0, 14);
      const recentEntries = entries
        .sort((a, b) => b.timestamp - a.timestamp)
        .slice(0, 20)
        .map((e) => ({
          dishName: e.dishName,
          totalCalories: e.totalCalories,
          protein_g: e.protein_g,
          carbs_g: e.carbs_g,
          fat_g: e.fat_g,
          timestamp: e.timestamp,
        }));

      const res = await fetch("/api/advice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ days, recentEntries }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error ?? `Request failed (${res.status})`);
      }
      setAdvice(json.advice);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong getting advice.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold">Advice</h1>
        <p className="text-sm text-stone-500">
          Personalized tips from Claude, based on what you&apos;ve logged.
        </p>
      </header>

      <button
        type="button"
        onClick={getAdvice}
        disabled={loading}
        data-testid="get-advice"
        className="w-full rounded-2xl bg-emerald-600 py-4 text-lg font-semibold text-white shadow-lg shadow-emerald-600/20 transition active:scale-[0.98] disabled:opacity-50"
      >
        {loading ? "Thinking…" : "💡 Get personalized advice"}
      </button>

      {loading && (
        <div className="flex items-center gap-3 rounded-2xl border border-stone-200 bg-white p-4 text-stone-600">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-emerald-600 border-t-transparent" />
          Claude is reviewing your logs…
        </div>
      )}

      {error && (
        <div
          className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
          data-testid="advice-error"
          role="alert"
        >
          {error}
        </div>
      )}

      {advice && (
        <article
          className="space-y-3 rounded-2xl border border-stone-200 bg-white p-5 text-[15px] leading-relaxed text-stone-700 shadow-sm"
          data-testid="advice-text"
        >
          {renderMarkdown(advice)}
        </article>
      )}
    </div>
  );
}
