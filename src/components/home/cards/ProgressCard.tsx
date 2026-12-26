"use client";
import type { ReactNode } from "react";
import type { ISODate, StatChipId } from "@/lib/types";
import { useStore } from "@/store";
import { getBestStreak, getDayProgress, isTargetHit, isTrackerDue } from "@/lib/selectors";
import { ProgressRing } from "@/components/ui/ProgressRing";
import { NumberRoll } from "@/components/ui/NumberRoll";
import { DashCard } from "./DashCard";

/** "Today so far": animated ring + three configurable mini stats. */
export function ProgressCard({ date, today }: { date: ISODate; today: ISODate }) {
  const s = useStore();
  const p = getDayProgress(s.tasks, s.habits, s.habitLogs, date);
  const pct = Math.round(p.pct * 100);
  const due = s.trackers.filter((t) => isTrackerDue(t, date) && t.target !== undefined);
  const hit = due.filter((t) => isTargetHit(t, s.trackerEntries[t.id]?.[date])).length;
  const mood = s.dayLogs[date]?.mood;
  const focus = s.trackers.find((t) => t.type === "duration" && t.direction === "higher");

  const stat: Record<StatChipId, () => { label: string; value: ReactNode } | null> = {
    tasks: () => ({ label: "Tasks", value: `${p.tasksDone}/${p.tasksTotal}` }),
    habits: () => ({ label: "Habits", value: `${p.habitsDone}/${p.habitsTotal}` }),
    trackers: () => ({ label: "On target", value: `${hit}/${due.length}` }),
    mood: () => ({ label: "Mood", value: mood !== undefined ? s.moodScale.levels[mood]?.emoji ?? "—" : "—" }),
    streak: () => ({ label: "Streak", value: `🔥${getBestStreak(s.habits, s.habitLogs, today).streak}` }),
    focus: () => (focus ? { label: focus.name, value: `${Number(s.trackerEntries[focus.id]?.[date] ?? 0)}m` } : null),
  };
  const chips = s.settings.statChips.map((id) => stat[id]()).filter(Boolean).slice(0, 3) as { label: string; value: ReactNode }[];

  return (
    <DashCard id="progress" title="Today so far">
      <div className="flex flex-1 flex-col items-center justify-center gap-4">
        <ProgressRing value={p.pct} size={150} stroke={16} color="mint" label={`${pct}% of today done`}>
          <span className="font-display text-4xl font-extrabold leading-none"><NumberRoll value={pct} suffix="%" /></span>
          <span className="text-xs font-semibold text-muted">{p.done} of {p.total}</span>
        </ProgressRing>
        <div className="grid w-full grid-cols-3 gap-2">
          {chips.map((c) => (
            <div key={c.label} className="rounded-2xl border-2 border-line bg-paper px-2 py-1.5 text-center">
              <p className="truncate text-[10px] font-bold uppercase tracking-wider text-muted">{c.label}</p>
              <p className="font-display text-lg font-extrabold">{c.value}</p>
            </div>
          ))}
        </div>
      </div>
    </DashCard>
  );
}
