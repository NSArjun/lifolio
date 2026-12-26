"use client";
import clsx from "clsx";
import { Mountain, Pencil, Trash2 } from "lucide-react";
import type { Goal } from "@/lib/types";
import { useStore } from "@/store";
import { toastDeleted } from "@/store/ui";
import { goalProgress } from "@/lib/selectors";
import { BG, BG_SOFT } from "@/lib/theme/colors";
import { ProgressRing } from "@/components/ui/ProgressRing";
import { DecoShape, type DecoVariant } from "@/components/ui/DecoShape";
import { StepList } from "./StepList";

const DECOS: DecoVariant[] = ["starburst", "blob", "triangle", "wave", "heart"];
const iconBtn = "rounded-full border-2 border-transparent p-1.5 hover:border-line";

/** One goal: title, why, progress ring, sortable steps with month chips. */
export function GoalCard({ goal, index, onEdit }: { goal: Goal; index: number; onEdit: () => void }) {
  const category = useStore((s) => s.goalCategories.find((c) => c.id === goal.categoryId));
  const deleteGoal = useStore((s) => s.deleteGoal);
  const p = goalProgress(goal);
  const done = goal.steps.filter((s) => s.done).length;

  return (
    <article className={clsx("relative flex flex-col overflow-hidden rounded-card border-2 border-line p-5 shadow-hard", goal.completedAt ? BG_SOFT[goal.color] : "bg-card")}>
      <DecoShape variant={DECOS[index % DECOS.length]} color={goal.color} corner="bl" size={90} />
      <div className="relative flex flex-1 flex-col">
        <header className="mb-3 flex items-start gap-4">
          <div className="min-w-0 flex-1">
            {category && <span className={clsx("mb-1.5 inline-block rounded-full border-2 border-line px-2 text-[11px] font-bold on-pastel", BG[category.color])}>{category.name}</span>}
            <h2 className="font-display text-2xl font-extrabold leading-tight">{goal.title}</h2>
            {goal.why && <p className="mt-1 text-hand text-xl leading-snug">{goal.why}</p>}
          </div>
          <ProgressRing value={p} size={76} stroke={9} color={goal.color} label={`${goal.title} progress`}>
            {goal.completedAt ? <Mountain size={22} aria-label="Summit reached" /> : <span className="font-display text-lg font-extrabold tabular-nums">{Math.round(p * 100)}%</span>}
          </ProgressRing>
        </header>
        <p className="mb-1 text-xs font-bold uppercase tracking-wider text-muted">{goal.steps.length ? `${done} of ${goal.steps.length} steps` : "Break it into steps"}</p>
        <div className="flex-1"><StepList goal={goal} /></div>
        <footer className="mt-3 flex items-center justify-end gap-1 border-t-2 border-dashed border-line/25 pt-2">
          <button type="button" className={iconBtn} aria-label={`Edit ${goal.title}`} onClick={onEdit}><Pencil size={16} /></button>
          <button type="button" className={iconBtn} aria-label={`Delete ${goal.title}`} onClick={() => toastDeleted(goal.title, deleteGoal(goal.id))}><Trash2 size={16} /></button>
        </footer>
      </div>
    </article>
  );
}
