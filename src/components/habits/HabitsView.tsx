"use client";
import { Plus } from "lucide-react";
import { useState } from "react";
import { PageHeader } from "@/components/shell/PageHeader";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { useStore } from "@/store";
import { useToday } from "@/lib/hooks/useNow";
import { HABIT_PRESETS } from "@/lib/presets/habits";
import type { Habit } from "@/lib/types";
import { WeekTable } from "./WeekTable";
import { HabitCard } from "./HabitCard";
import { HabitEditor } from "./HabitEditor";
import { HabitInsights } from "./HabitInsights";

export function HabitsView() {
  const habits = useStore((s) => s.habits);
  const addHabit = useStore((s) => s.addHabit);
  const today = useToday();
  const [editor, setEditor] = useState<{ open: boolean; editing?: Habit }>({ open: false });
  const active = habits.filter((h) => !h.archived).sort((a, b) => a.order - b.order);
  const archived = habits.filter((h) => h.archived);
  const unused = HABIT_PRESETS.filter((p) => !habits.some((h) => h.name === p.name)).slice(0, 8);

  return (
    <>
      <PageHeader title="Habits" subtitle="Gentle streaks. Missing a day never resets how far you've come.">
        <Button variant="ink" icon={<Plus size={16} />} onClick={() => setEditor({ open: true })}>New habit</Button>
      </PageHeader>
      {!active.length ? (
        <EmptyState title="No habits yet" line="Pick one small thing you'd like to do more often." action={<Button variant="sage" onClick={() => setEditor({ open: true })}>Create a habit</Button>} />
      ) : (
        <div className="space-y-8">
          <WeekTable habits={active} today={today} />
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {active.map((h, i) => <HabitCard key={h.id} habit={h} index={i} today={today} onEdit={() => setEditor({ open: true, editing: h })} />)}
          </div>
          <HabitInsights habits={active} today={today} />
        </div>
      )}
      {unused.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-3 font-display text-xl font-extrabold">Ideas</h2>
          <div className="flex flex-wrap gap-2">
            {unused.map(({ focus: _f, ...p }) => <Button key={p.name} size="sm" icon={<Plus size={14} />} onClick={() => addHabit({ ...p, createdAt: today })}>{p.name}</Button>)}
          </div>
        </section>
      )}
      {archived.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-3 font-display text-xl font-extrabold">Archived</h2>
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {archived.map((h, i) => <HabitCard key={h.id} habit={h} index={i} today={today} onEdit={() => setEditor({ open: true, editing: h })} />)}
          </div>
        </section>
      )}
      <HabitEditor open={editor.open} editing={editor.editing} onClose={() => setEditor({ open: false })} />
    </>
  );
}
