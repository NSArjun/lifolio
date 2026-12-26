"use client";
import clsx from "clsx";
import { Plus } from "lucide-react";
import { useState } from "react";
import type { Goal } from "@/lib/types";
import { useStore } from "@/store";
import { overallGoalProgress } from "@/lib/selectors";
import { BG } from "@/lib/theme/colors";
import { PageHeader } from "@/components/shell/PageHeader";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { ProgressBar } from "@/components/ui/ProgressRing";
import { GoalCard } from "./GoalCard";
import { GoalEditor } from "./GoalEditor";
import { VisionBoard } from "./VisionBoard";

export function GoalsView() {
  const goals = useStore((s) => s.goals);
  const categories = useStore((s) => s.goalCategories);
  const year = useStore((s) => s.settings.focusYear);
  const [filter, setFilter] = useState<string | null>(null);
  const [editor, setEditor] = useState<{ open: boolean; editing?: Goal }>({ open: false });
  const sorted = [...goals].sort((a, b) => Number(!!a.completedAt) - Number(!!b.completedAt) || a.order - b.order);
  const shown = filter ? sorted.filter((g) => g.categoryId === filter) : sorted;
  const used = categories.filter((c) => goals.some((g) => g.categoryId === c.id));
  const overall = overallGoalProgress(goals);
  const done = goals.filter((g) => g.completedAt).length;

  return (
    <>
      <PageHeader title={`Goals for ${year}`} subtitle="Big dreams, broken into steps you can put on a month.">
        <Button variant="ink" icon={<Plus size={16} />} onClick={() => setEditor({ open: true })}>New goal</Button>
      </PageHeader>
      {!goals.length ? (
        <EmptyState title="No goals yet" line="Pick one thing you'd love to have done by December, then give it a few steps."
          action={<Button variant="butter" onClick={() => setEditor({ open: true })}>Set a goal</Button>} />
      ) : (
        <>
          <div className="mb-6 flex flex-wrap items-center gap-4">
            <div className="min-w-[14rem] flex-1 md:max-w-sm">
              <p className="mb-1 text-sm font-bold">{done} of {goals.length} reached · {Math.round((overall ?? 0) * 100)}% of all steps</p>
              <ProgressBar value={overall ?? 0} color="butter" label="Overall goal progress" />
            </div>
            {used.length > 0 && (
              <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
                <button type="button" onClick={() => setFilter(null)} aria-pressed={!filter} className={clsx("pill text-xs", !filter ? "bg-ink text-cream" : "bg-paper")}>All</button>
                {used.map((c) => (
                  <button key={c.id} type="button" onClick={() => setFilter(filter === c.id ? null : c.id)} aria-pressed={filter === c.id}
                    className={clsx("pill text-xs on-pastel", BG[c.color], filter === c.id && "ring-2 ring-line ring-offset-2 ring-offset-cream")}>{c.name}</button>
                ))}
              </div>
            )}
          </div>
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {shown.map((g, i) => <GoalCard key={g.id} goal={g} index={i} onEdit={() => setEditor({ open: true, editing: g })} />)}
          </div>
        </>
      )}
      <div className="mt-12"><VisionBoard /></div>
      <GoalEditor open={editor.open} editing={editor.editing} onClose={() => setEditor({ open: false })} />
    </>
  );
}
