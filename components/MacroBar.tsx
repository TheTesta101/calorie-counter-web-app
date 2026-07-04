interface Props {
  protein_g: number;
  carbs_g: number;
  fat_g: number;
}

export default function MacroBar({ protein_g, carbs_g, fat_g }: Props) {
  // Weight by calories per gram so the bar reflects energy contribution
  const p = protein_g * 4;
  const c = carbs_g * 4;
  const f = fat_g * 9;
  const total = p + c + f;
  if (total === 0) return null;

  return (
    <div>
      <div className="flex h-2.5 overflow-hidden rounded-full">
        <div className="bg-sky-500" style={{ width: `${(p / total) * 100}%` }} />
        <div className="bg-amber-500" style={{ width: `${(c / total) * 100}%` }} />
        <div className="bg-rose-400" style={{ width: `${(f / total) * 100}%` }} />
      </div>
      <div className="mt-1.5 flex justify-between text-xs text-stone-500">
        <span>
          <span className="mr-1 inline-block h-2 w-2 rounded-full bg-sky-500" />
          Protein {protein_g}g
        </span>
        <span>
          <span className="mr-1 inline-block h-2 w-2 rounded-full bg-amber-500" />
          Carbs {carbs_g}g
        </span>
        <span>
          <span className="mr-1 inline-block h-2 w-2 rounded-full bg-rose-400" />
          Fat {fat_g}g
        </span>
      </div>
    </div>
  );
}
