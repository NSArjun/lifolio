"use client";
import clsx from "clsx";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { format } from "date-fns";
import type { Habit, ISODate } from "@/lib/types";
import { useStore } from "@/store";
import { addDaysISO, fromISO, weekOf } from "@/lib/date";
import { getStreak, habitGoal, habitValue, isHabitDue } from "@/lib/selectors";
import { AppIcon } from "@/lib/icons";
import { BG } from "@/lib/theme/colors";
import { HabitCircle } from "@/components/ui/HabitCircle";
import { Card } from "@/components/ui/Card";
import { StreakChip } from "./StreakChip";

/** Habits × days of the week, with big circular check buttons. */
export function WeekTable({ habits, today }: { habits: Habit[]; today: ISODate }) {
  const weekStart = useStore((s) => s.settings.weekStartsOn);
  const logs = useStore((s) => s.habitLogs);
  const toggle = useStore((s) => s.toggleHabit);
  const [anchor, setAnchor] = useState(today);
  const days = weekOf(anchor, weekStart);
  const isCurrent = days.includes(today);

  return (
    <Card padded={false} className="overflow-x-auto">
      <div className="flex items-center justify-between gap-2 px-5 pt-5">
        <h2 className="font-display text-xl font-extrabold">This week</h2>
        <div className="flex items-center gap-1">
          <button type="button" aria-label="Previous week" onClick={() => setAnchor(addDaysISO(anchor, -7))} className="rounded-full border-2 border-line p-1"><ChevronLeft size={16} /></button>
          <span className="min-w-[9rem] text-center text-sm font-semibold">{format(fromISO(days[0]), "MMM d")} – {format(fromISO(days[6]), "MMM d")}</span>
          <button type="button" aria-label="Next week" onClick={() => setAnchor(addDaysISO(anchor, 7))} className="rounded-full border-2 border-line p-1"><ChevronRight size={16} /></button>
          {!isCurrent && <button type="button" onClick={() => setAnchor(today)} className="pill ml-1 bg-paper text-xs">This week</button>}
        </div>
      </div>
      <table className="mt-3 w-full min-w-[640px] border-separate border-spacing-y-1.5 px-3 pb-4">
        <thead>
          <tr>
            <th className="w-[34%] px-2 text-left text-xs font-bold uppercase tracking-wider text-muted">Habit</th>
            {days.map((d) => (
              <th key={d} className="px-1 text-center">
                <span className={clsx("inline-flex flex-col items-center rounded-xl px-2 py-1 text-xs font-bold", d === today && "bg-ink text-cream")}>
                  <span>{format(fromISO(d), "EEE")}</span>
                  <span className="font-display text-base">{format(fromISO(d), "d")}</span>
                </span>
              </th>
            ))}
            <th className="px-2 text-right text-xs font-bold uppercase tracking-wider text-muted">Streak</th>
          </tr>
        </thead>
        <tbody>
          {habits.map((h) => (
            <tr key={h.id}>
              <td className="px-2">
                <span className="flex items-center gap-2 font-semibold">
                  <span className={clsx("flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border-2 border-line on-pastel", BG[h.color])}><AppIcon icon={h.icon} size={15} /></span>
                  <span className="truncate">{h.name}</span>
                </span>
              </td>
              {days.map((d) => {
                const due = isHabitDue(h, d);
                const v = habitValue(logs, h.id, d);
                const goal = habitGoal(h);
                return (
                  <td key={d} className="px-1 text-center">
                    {due ? (
                      <HabitCircle done={v >= goal} partial={v / goal} color={h.color} label={`${h.name} on ${format(fromISO(d), "EEEE")}`} onToggle={() => toggle(h.id, d)} disabled={d > today} />
                    ) : (
                      <span className="inline-block h-1.5 w-1.5 rounded-full bg-ink/20" role="img" aria-label="Not scheduled" />
                    )}
                  </td>
                );
              })}
              <td className="px-2 text-right"><StreakChip streak={getStreak(h, logs, today)} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}
