import MacroBar from "./MacroBar";

interface Props {
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  entryCount: number;
}

export default function DailySummary({ calories, protein_g, carbs_g, fat_g, entryCount }: Props) {
  return (
    <section
      className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
      data-testid="daily-summary"
    >
      <div className="flex items-baseline justify-between">
        <h2 className="text-sm font-medium uppercase tracking-wide text-stone-500">Today</h2>
        <span className="text-xs text-stone-400">
          {entryCount} {entryCount === 1 ? "meal" : "meals"}
        </span>
      </div>
      <p className="mt-1 text-4xl font-bold text-stone-900">
        {calories.toLocaleString()}
        <span className="ml-1 text-base font-normal text-stone-500">kcal</span>
      </p>
      <div className="mt-4">
        <MacroBar protein_g={protein_g} carbs_g={carbs_g} fat_g={fat_g} />
      </div>
    </section>
  );
}
