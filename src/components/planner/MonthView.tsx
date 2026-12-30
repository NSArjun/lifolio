"use client";
import clsx from "clsx";
import { labelChip } from "@/lib/theme/labels";
import { addDays, endOfMonth, endOfWeek, format, startOfMonth, startOfWeek } from "date-fns";
import { useState } from "react";
import type { ISODate, Task } from "@/lib/types";
import { useStore } from "@/store";
import { formatTime, fromISO, orderedWeekdays, toISO, WEEKDAY_SHORT } from "@/lib/date";
import { effectiveRegion, getDayLabels, getStepsForMonth, getTasksForDate, isTaskDone } from "@/lib/selectors";
import { Checkbox } from "@/components/ui/Checkbox";
import { BG } from "@/lib/theme/colors";

const MAX = 3;

/** Calendar grid: chips per day, today circled, "+n more" popover, click a date for Day view. */
export function MonthView({ anchor, today, onOpen, onOpenDay }: { anchor: ISODate; today: ISODate; onOpen: (t: Task) => void; onOpenDay: (d: ISODate) => void }) {
  const { weekStartsOn, timeFormat, holidayRegion, calendarStyle, focusYear } = useStore((s) => s.settings);
  const tasks = useStore((s) => s.tasks);
  const categories = useStore((s) => s.categories);
  const special = useStore((s) => s.specialDates);
  const goals = useStore((s) => s.goals);
  const toggleStep = useStore((s) => s.toggleStep);
  const [more, setMore] = useState<ISODate | null>(null);
  const a = fromISO(anchor);
  const month = a.getMonth();
  const start = startOfWeek(startOfMonth(a), { weekStartsOn });
  const end = endOfWeek(endOfMonth(a), { weekStartsOn });
  const days: ISODate[] = [];
  for (let d = start; d <= end; d = addDays(d, 1)) days.push(toISO(d));
  const color = (t: Task) => BG[categories.find((c) => c.id === t.categoryId)?.color ?? "sky"];

  const chip = (t: Task, d: ISODate) => (
    <button key={t.id} type="button" onClick={(e) => { e.stopPropagation(); onOpen(t); }}
      className={clsx("block w-full truncate rounded-md border-2 border-line px-1.5 text-left text-[11px] font-bold", isTaskDone(t, d) ? "border-line/40 bg-paper text-muted line-through" : clsx(color(t), "on-pastel"))}>
      {t.time && <span className="mr-1 tabular-nums">{formatTime(t.time, timeFormat)}</span>}{t.title}
    </button>
  );

  const steps = fromISO(anchor).getFullYear() === focusYear ? getStepsForMonth(goals, month) : [];

  return (
    <>
    {steps.length > 0 && (
      <section className="mb-4 flex flex-wrap items-center gap-2 rounded-2xl border-2 border-line bg-butter/30 px-4 py-2.5" aria-label="Goal steps this month">
        <span className="mr-1 text-xs font-bold uppercase tracking-wider">Goal steps this month</span>
        {steps.map(({ goal, step }) => (
          <span key={step.id} className={clsx("flex items-center gap-1.5 rounded-full border-2 border-line py-0.5 pl-1 pr-2.5 text-xs font-bold on-pastel", BG[goal.color])}>
            <Checkbox checked={step.done} onChange={() => toggleStep(goal.id, step.id)} color={goal.color} label={step.text} size={16} />
            <span className={clsx(step.done && "line-through opacity-60")}>{step.text}</span>
          </span>
        ))}
      </section>
    )}
    <div className="rounded-card border-2 border-line bg-card shadow-hard print-full">
      <div className="grid grid-cols-7 rounded-t-[20px] border-b-2 border-line bg-sky/40">
        {orderedWeekdays(weekStartsOn).map((w) => <span key={w} className="py-2 text-center text-xs font-bold uppercase tracking-wider">{WEEKDAY_SHORT[w]}</span>)}
      </div>
      <div className="grid grid-cols-7">
        {days.map((d, i) => {
          const list = getTasksForDate(tasks, d);
          const labels = getDayLabels(d, special, effectiveRegion({ calendarStyle, holidayRegion }));
          const inMonth = fromISO(d).getMonth() === month;
          return (
            <div key={d} onClick={() => onOpenDay(d)}
              className={clsx("relative min-h-[6.5rem] cursor-pointer border-line/20 p-1.5 hover:bg-butter/25 md:min-h-[8rem]",
                i % 7 !== 6 && "border-r-2", i < days.length - 7 && "border-b-2", !inMonth && "bg-paper/60 text-muted")}>
              <div className="mb-1 flex items-center gap-1">
                <button type="button" onClick={(e) => { e.stopPropagation(); onOpenDay(d); }} aria-label={`${fromISO(d).getDate()}, open ${format(fromISO(d), "EEEE MMMM d")}`}
                  className={clsx("grid h-7 w-7 place-items-center rounded-full text-sm font-extrabold tabular-nums hover:bg-butter/60", d === today && "border-2 border-line bg-butter text-onpastel shadow-hard-xs")}>
                  {fromISO(d).getDate()}
                </button>
                {labels[0] && <span className={clsx("hidden truncate rounded-full border-[1.5px] px-1.5 text-[10px] font-bold md:inline", labelChip(labels[0].kind, labels[0].color))}>{labels[0].label}</span>}
              </div>
              <div className="hidden space-y-0.5 sm:block">
                {list.slice(0, MAX).map((t) => chip(t, d))}
                {list.length > MAX && (
                  <button type="button" onClick={(e) => { e.stopPropagation(); setMore(more === d ? null : d); }} className="text-[11px] font-bold text-muted hover:text-ink">
                    +{list.length - MAX} more
                  </button>
                )}
              </div>
              {list.length > 0 && (
                <div className="flex gap-0.5 sm:hidden">{list.slice(0, 4).map((t) => <span key={t.id} className={clsx("h-1.5 w-1.5 rounded-full border border-line", color(t))} />)}</div>
              )}
              {more === d && (
                <div className="absolute left-0 top-full z-20 w-56 space-y-0.5 rounded-xl border-2 border-line bg-paper p-2 shadow-hard-sm" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={`All plans on ${d}`}>
                  {list.map((t) => chip(t, d))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
    </>
  );
}
