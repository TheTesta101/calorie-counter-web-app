"use client";

import MacroBar from "@/components/MacroBar";
import { useEntries, useToday } from "@/lib/hooks";
import { aggregateByDay, toLocalDate } from "@/lib/storage";

function lastNDates(endDate: string, n: number): string[] {
  if (!endDate) return [];
  const [y, m, d] = endDate.split("-").map(Number);
  const end = new Date(y, m - 1, d, 12).getTime(); // noon avoids DST edge cases
  const dates: string[] = [];
  for (let i = n - 1; i >= 0; i--) {
    dates.push(toLocalDate(end - i * 86_400_000));
  }
  return dates;
}

function formatDayLabel(date: string): string {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString([], {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export default function HistoryPage() {
  const entries = useEntries();
  const today = useToday();
  const days = aggregateByDay(entries);

  const byDate = new Map(days.map((d) => [d.date, d]));
  const week = lastNDates(today, 7);
  const maxCalories = Math.max(1, ...week.map((d) => byDate.get(d)?.calories ?? 0));

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold">History</h1>
        <p className="text-sm text-stone-500">Your intake over time.</p>
      </header>

      <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-sm font-medium uppercase tracking-wide text-stone-500">
          Last 7 days
        </h2>
        <div className="flex items-end gap-2" data-testid="week-chart">
          {week.map((date) => {
            const cal = byDate.get(date)?.calories ?? 0;
            const barHeight = Math.max(4, Math.round((cal / maxCalories) * 104));
            return (
              <div key={date} className="flex flex-1 flex-col items-center justify-end gap-1">
                <span className="text-[10px] text-stone-500">
                  {cal > 0 ? cal.toLocaleString() : ""}
                </span>
                <div
                  className={`w-full rounded-t-md ${cal > 0 ? "bg-emerald-500" : "bg-stone-200"}`}
                  style={{ height: `${barHeight}px` }}
                  title={`${date}: ${cal} kcal`}
                />
                <span className="text-[10px] text-stone-400">{date.slice(8)}</span>
              </div>
            );
          })}
        </div>
      </section>

      <section>
        <h2 className="mb-2 text-sm font-medium uppercase tracking-wide text-stone-500">
          Daily totals
        </h2>
        {days.length === 0 ? (
          <p className="py-8 text-center text-sm text-stone-400">
            No history yet — log some meals first.
          </p>
        ) : (
          <ul className="space-y-2" data-testid="day-list">
            {days.map((day) => (
              <li
                key={day.date}
                className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm"
              >
                <div className="flex items-baseline justify-between">
                  <p className="font-medium text-stone-900">{formatDayLabel(day.date)}</p>
                  <p className="font-semibold text-stone-900">
                    {day.calories.toLocaleString()}
                    <span className="ml-1 text-xs font-normal text-stone-500">kcal</span>
                  </p>
                </div>
                <p className="mb-2 text-xs text-stone-400">
                  {day.entryCount} {day.entryCount === 1 ? "meal" : "meals"}
                </p>
                <MacroBar protein_g={day.protein_g} carbs_g={day.carbs_g} fat_g={day.fat_g} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
