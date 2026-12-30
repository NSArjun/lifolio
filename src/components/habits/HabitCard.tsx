"use client";
import clsx from "clsx";
import { format } from "date-fns";
import { Archive, ArchiveRestore, Bell, Pencil, Trash2 } from "lucide-react";
import type { Habit, ISODate } from "@/lib/types";
import { useStore } from "@/store";
import { toastDeleted } from "@/store/ui";
import { getLifetimeTotal, getRecentCount, getStreak, habitValue, habitGoal, isHabitDue } from "@/lib/selectors";
import { addDaysISO, formatTime, fromISO } from "@/lib/date";
import { AppIcon } from "@/lib/icons";
import { BG, cssColor } from "@/lib/theme/colors";
import { NumberRoll } from "@/components/ui/NumberRoll";
import { DecoShape, type DecoVariant } from "@/components/ui/DecoShape";
import { StreakFlame } from "./StreakChip";

const DECOS: DecoVariant[] = ["blob", "starburst", "heart", "triangle", "wave"];
const iconBtn = "rounded-full border-2 border-transparent p-1.5 hover:border-line";

export function HabitCard({ habit, today, onEdit, index }: { habit: Habit; today: ISODate; onEdit: () => void; index: number }) {
  const logs = useStore((s) => s.habitLogs);
  const settings = useStore((s) => s.settings);
  const { updateHabit, deleteHabit } = useStore.getState();
  const recent = getRecentCount(habit, logs, today, 30);
  const total = getLifetimeTotal(habit, logs);
  const goal = habitGoal(habit);
  const streak = getStreak(habit, logs, today);
  const strip = Array.from({ length: 30 }, (_, i) => {
    const day = addDaysISO(today, i - 29);
    const value = habitValue(logs, habit.id, day);
    return { day, v: isHabitDue(habit, day) || value > 0 ? Math.min(1, value / goal) : null };
  });
  const tile = "rounded-2xl border-2 border-line px-2.5 py-2 shadow-hard-sm";

  return (
    <article className={clsx("relative overflow-hidden rounded-card border-2 border-line bg-card p-5 shadow-hard", habit.archived && "opacity-70")}>
      <DecoShape variant={DECOS[index % DECOS.length]} color={habit.color} corner="tr" size={96} />
      <div className="relative">
        <header className="mb-3 flex items-start gap-3 pr-10">
          <span className={clsx("flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border-2 border-line on-pastel", BG[habit.color])}><AppIcon icon={habit.icon} size={20} /></span>
          <div className="min-w-0">
            <h3 className="truncate font-display text-xl font-extrabold">{habit.name}</h3>
            <p className="text-xs font-semibold text-muted">
              {habit.target.type === "count" ? `${habit.target.count} ${habit.target.unit}` : "Yes / no"}
              {habit.reminderTime && <span className="ml-2 inline-flex items-center gap-0.5"><Bell size={11} /> {formatTime(habit.reminderTime, settings.timeFormat)}</span>}
            </p>
          </div>
        </header>
        <dl className="mb-4 grid grid-cols-2 gap-2">
          <div className={clsx(tile, streak > 0 ? "bg-butter on-pastel" : "bg-paper")}>
            <dt className="sr-only">Current streak</dt>
            <dd className="flex items-center gap-1 font-display text-3xl font-extrabold leading-none"><StreakFlame streak={streak} /><NumberRoll value={streak} /></dd>
            <p className={clsx("mt-1 text-[11px] font-bold", streak > 0 ? "" : "text-muted")} aria-hidden>day streak</p>
          </div>
          <div className={clsx(tile, "on-pastel", BG[habit.color])}>
            <dt className="sr-only">Total days done</dt>
            <dd className="font-display text-3xl font-extrabold leading-none"><NumberRoll value={total} /></dd>
            <p className="mt-1 text-[11px] font-bold" aria-hidden>{total === 1 ? "day done" : "days done"}</p>
          </div>
        </dl>
        <div>
          <div className="flex gap-[3px]" role="img" aria-label={`${habit.name}: ${recent} of the last 30 days done`}>
            {strip.map(({ day, v }) => (
              <span key={day} title={`${format(fromISO(day), "EEE MMM d")}${v === null ? " · not scheduled" : v > 0 ? " · done" : ""}`}
                className={clsx("h-6 min-w-0 flex-1 rounded-[3px] border-[1.5px]", v === null ? "border-line/25" : "border-line", day === today && "ring-2 ring-line ring-offset-1 ring-offset-card")}
                style={{ background: v === null ? "transparent" : v === 0 ? "rgb(var(--paper))" : cssColor(habit.color, v > 0.75, 0.3 + v * 0.7) }} />
            ))}
          </div>
          <div className="mt-1 flex justify-between text-[10px] font-bold uppercase tracking-wider text-muted" aria-hidden>
            <span>30 days ago</span><span>{recent}/30</span><span>Today</span>
          </div>
        </div>
        <footer className="mt-4 flex justify-end gap-1 border-t-2 border-dashed border-line/25 pt-2">
          <button type="button" className={iconBtn} aria-label="Edit habit" onClick={onEdit}><Pencil size={16} /></button>
          <button type="button" className={iconBtn} aria-label={habit.archived ? "Restore habit" : "Archive habit"} onClick={() => updateHabit(habit.id, { archived: !habit.archived })}>{habit.archived ? <ArchiveRestore size={16} /> : <Archive size={16} />}</button>
          <button type="button" className={iconBtn} aria-label="Delete habit" onClick={() => toastDeleted(habit.name, deleteHabit(habit.id))}><Trash2 size={16} /></button>
        </footer>
      </div>
    </article>
  );
}
