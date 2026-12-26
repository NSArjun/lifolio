"use client";
import clsx from "clsx";
import Link from "next/link";
import { Flame } from "lucide-react";
import type { ISODate } from "@/lib/types";
import { useStore } from "@/store";
import { getHabitsDue, getStreak, habitGoal, habitValue } from "@/lib/selectors";
import { AppIcon } from "@/lib/icons";
import { HabitCircle } from "@/components/ui/HabitCircle";
import { StreakChip } from "@/components/habits/StreakChip";
import { DashCard } from "./DashCard";

/** Checklist of habits due on the day. */
export function HabitsTodayCard({ date, today }: { date: ISODate; today: ISODate }) {
  const habits = useStore((s) => s.habits);
  const logs = useStore((s) => s.habitLogs);
  const toggle = useStore((s) => s.toggleHabit);
  const due = getHabitsDue(habits, date);
  return (
    <DashCard id="habits" title="Habits today" icon={<Flame size={18} />} action={<Link href="/habits" className="text-sm font-bold underline underline-offset-2">All</Link>}>
      <ul className="space-y-2">
        {due.map((h) => {
          const v = habitValue(logs, h.id, date), goal = habitGoal(h);
          return (
            <li key={h.id} className="flex items-center gap-3">
              <HabitCircle done={v >= goal} partial={v / goal} color={h.color} label={h.name} size={34} onToggle={() => toggle(h.id, date)} disabled={date > today} />
              <AppIcon icon={h.icon} size={15} className="shrink-0 text-muted" />
              <span className={clsx("min-w-0 flex-1 truncate font-medium", v >= goal && "text-muted")}>{h.name}{h.target.type === "count" && <span className="ml-1 text-xs text-muted">{v}/{goal} {h.target.unit}</span>}</span>
              <StreakChip streak={getStreak(h, logs, today)} />
            </li>
          );
        })}
        {!due.length && <li className="text-hand text-xl text-muted">{habits.length ? "A rest day for your habits." : "No habits yet — add one on the Habits page."}</li>}
      </ul>
    </DashCard>
  );
}
