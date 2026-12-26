"use client";
import clsx from "clsx";
import { Archive, ArchiveRestore, Bell, Pencil, Trash2 } from "lucide-react";
import type { Habit, ISODate } from "@/lib/types";
import { useStore } from "@/store";
import { toastDeleted } from "@/store/ui";
import { getLifetimeTotal, getRecentCount, getStreak, habitValue, habitGoal, isHabitDue } from "@/lib/selectors";
import { orderedWeekdays, formatTime } from "@/lib/date";
import { AppIcon } from "@/lib/icons";
import { BG } from "@/lib/theme/colors";
import { CalendarHeatmap } from "@/components/charts/CalendarHeatmap";
import { DayPicker } from "@/components/ui/Controls";
import { NumberRoll } from "@/components/ui/NumberRoll";
import { DecoShape, type DecoVariant } from "@/components/ui/DecoShape";
import { StreakChip } from "./StreakChip";

const DECOS: DecoVariant[] = ["blob", "starburst", "heart", "triangle", "wave"];
const iconBtn = "rounded-full border-2 border-transparent p-1.5 hover:border-line";

export function HabitCard({ habit, today, onEdit, index }: { habit: Habit; today: ISODate; onEdit: () => void; index: number }) {
  const logs = useStore((s) => s.habitLogs);
  const settings = useStore((s) => s.settings);
  const { updateHabit, deleteHabit } = useStore.getState();
  const recent = getRecentCount(habit, logs, today, 35);
  const total = getLifetimeTotal(habit, logs);
  const goal = habitGoal(habit);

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
        <div className="mb-3 flex items-end gap-5">
          <div>
            <p className="font-display text-4xl font-extrabold leading-none"><NumberRoll value={total} /></p>
            <p className="text-xs font-semibold text-muted">times, all-time</p>
          </div>
          <StreakChip streak={getStreak(habit, logs, today)} size="lg" />
        </div>
        <CalendarHeatmap end={today} weeks={5} weekStartsOn={settings.weekStartsOn} color={habit.color} cell={18} label={`${habit.name}, last 5 weeks`}
          intensity={(d) => (isHabitDue(habit, d) || habitValue(logs, habit.id, d) > 0 ? Math.min(1, habitValue(logs, habit.id, d) / goal) : null)} />
        <p className="mt-2 text-hand text-xl">{recent} {recent === 1 ? "time" : "times"} in the last 5 weeks</p>
        <div className="mt-3">
          <DayPicker value={habit.days} order={orderedWeekdays(settings.weekStartsOn)} onChange={(days) => days.length && updateHabit(habit.id, { days: days as Habit["days"] })} />
        </div>
        <footer className="mt-3 flex justify-end gap-1 border-t-2 border-dashed border-line/25 pt-2">
          <button type="button" className={iconBtn} aria-label="Edit habit" onClick={onEdit}><Pencil size={16} /></button>
          <button type="button" className={iconBtn} aria-label={habit.archived ? "Restore habit" : "Archive habit"} onClick={() => updateHabit(habit.id, { archived: !habit.archived })}>{habit.archived ? <ArchiveRestore size={16} /> : <Archive size={16} />}</button>
          <button type="button" className={iconBtn} aria-label="Delete habit" onClick={() => toastDeleted(habit.name, deleteHabit(habit.id))}><Trash2 size={16} /></button>
        </footer>
      </div>
    </article>
  );
}
