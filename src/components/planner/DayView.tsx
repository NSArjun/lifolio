"use client";
import clsx from "clsx";
import { labelChip } from "@/lib/theme/labels";
import { format } from "date-fns";
import { useState } from "react";
import type { ISODate, Task } from "@/lib/types";
import { useStore } from "@/store";
import { useNow } from "@/lib/hooks/useNow";
import { formatHour, formatTime, fromISO, hhmmOf, minutesOf, todayISO } from "@/lib/date";
import { effectiveRegion, getDayLabels, getEventsForDate, getTodosForDate, isTaskDone } from "@/lib/selectors";
import { BG } from "@/lib/theme/colors";
import { TaskRow } from "@/components/tasks/TaskRow";
import { InlineAdd } from "@/components/tasks/InlineAdd";

const ROW = 56; // px per hour

/** Hourly vertical schedule + to-dos + the day's note. */
export function DayView({ date, onOpen }: { date: ISODate; onOpen: (t: Task) => void }) {
  const now = useNow();
  const { timelineStart: a, timelineEnd: b, timeFormat, holidayRegion, calendarStyle } = useStore((s) => s.settings);
  const tasks = useStore((s) => s.tasks);
  const categories = useStore((s) => s.categories);
  const special = useStore((s) => s.specialDates);
  const note = useStore((s) => s.dayLogs[date]?.note ?? "");
  const setDayLog = useStore((s) => s.setDayLog);
  const addTask = useStore((s) => s.addTask);
  const [pending, setPending] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const events = getEventsForDate(tasks, date);
  const todos = getTodosForDate(tasks, date);
  const labels = getDayLabels(date, special, effectiveRegion({ calendarStyle, holidayRegion }));
  const hours = Array.from({ length: b - a }, (_, i) => a + i);
  const top = (min: number) => ((min - a * 60) / 60) * ROW;
  const isToday = date === todayISO(now);
  const nowMin = now.getHours() * 60 + now.getMinutes();

  const add = () => {
    if (title.trim() && pending) addTask({ title: title.trim(), date, time: pending, duration: 60 });
    setPending(null);
    setTitle("");
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
      <section className="rounded-card border-2 border-line bg-card p-4 shadow-hard print-full" aria-label="Schedule">
        <header className="mb-3 flex flex-wrap items-end gap-3">
          <span className="font-display text-6xl font-extrabold leading-none tabular-nums">{format(fromISO(date), "d")}</span>
          <div className="pb-1">
            <p className="text-lg font-bold">{format(fromISO(date), "EEEE")}</p>
            <p className="text-sm text-muted">{format(fromISO(date), "MMMM yyyy")}</p>
          </div>
          {labels.map((l) => <span key={l.label} className={clsx("mb-1 rounded-full border-[1.5px] px-2.5 text-xs font-bold", labelChip(l.kind, l.color))}>{l.label}</span>)}
        </header>
        <div className="relative" style={{ height: hours.length * ROW }}>
          {hours.map((h) => (
            <button key={h} type="button" onClick={() => { setPending(hhmmOf(h * 60)); setTitle(""); }}
              className="group absolute inset-x-0 flex border-t-2 border-dashed border-line/15 text-left hover:bg-butter/20"
              style={{ top: top(h * 60), height: ROW }} aria-label={`Add event at ${formatHour(h, timeFormat)}`}>
              <span className="w-16 shrink-0 pt-1 text-xs font-bold text-muted">{formatHour(h, timeFormat)}</span>
              <span className="pt-1 text-xs font-semibold text-muted opacity-0 group-hover:opacity-100">+ Add</span>
            </button>
          ))}
          {events.map((ev) => {
            const start = Math.max(a * 60, minutesOf(ev.time!));
            const h = Math.max(26, ((ev.duration ?? 30) / 60) * ROW - 4);
            const cat = categories.find((c) => c.id === ev.categoryId);
            const done = isTaskDone(ev, date);
            return (
              <button key={ev.id} type="button" onClick={() => onOpen(ev)}
                className={clsx("absolute left-16 right-2 overflow-hidden rounded-xl border-2 border-line px-3 py-1 text-left shadow-hard-xs on-pastel", cat ? BG[cat.color] : "bg-sky", done && "opacity-50")}
                style={{ top: top(start) + 2, height: h }}>
                <span className={clsx("block truncate text-sm font-bold", done && "line-through")}>{ev.title}</span>
                {h > 44 && <span className="block text-xs font-semibold">{formatTime(ev.time, timeFormat)}{ev.duration ? ` · ${ev.duration} min` : ""}</span>}
              </button>
            );
          })}
          {isToday && nowMin >= a * 60 && nowMin <= b * 60 && (
            <div className="pointer-events-none absolute left-14 right-0 h-0.5 bg-coral-deep" style={{ top: top(nowMin) }} aria-label="Now">
              <span className="absolute -left-1.5 -top-[5px] h-3 w-3 rounded-full border-2 border-line bg-coral" />
            </div>
          )}
          {pending && (
            <form className="absolute left-16 right-2 z-10 flex items-center gap-2 rounded-xl border-2 border-line bg-paper p-1.5 shadow-hard-sm"
              style={{ top: top(minutesOf(pending)) + 4 }} onSubmit={(e) => { e.preventDefault(); add(); }}>
              <span className="px-1 text-xs font-bold">{formatTime(pending, timeFormat)}</span>
              <input autoFocus aria-label="New event title" className="input flex-1 py-1 text-sm" value={title}
                onChange={(e) => setTitle(e.target.value)} onKeyDown={(e) => e.key === "Escape" && setPending(null)} onBlur={() => !title && setPending(null)} placeholder="What's happening?" />
              <button type="submit" className="pill bg-mint py-1 text-xs on-pastel">Add</button>
            </form>
          )}
        </div>
      </section>
      <div className="space-y-5">
        <section className="rounded-card border-2 border-line bg-card p-4 shadow-hard" aria-label="To-dos">
          <h3 className="mb-2 font-display text-xl font-extrabold">To-dos</h3>
          <ul className="space-y-0.5">{todos.map((t) => <TaskRow key={t.id} task={t} date={date} onOpen={() => onOpen(t)} />)}</ul>
          {!todos.length && <p className="py-2 text-sm text-muted">A clear list. Add one below or enjoy the space.</p>}
          <InlineAdd date={date} placeholder="Add a to-do" />
        </section>
        <section className="rounded-card border-2 border-line bg-butter/40 p-4 shadow-hard" aria-label="Day note">
          <h3 className="mb-2 font-display text-xl font-extrabold">Note</h3>
          <textarea className="paper-lined min-h-[9rem] w-full resize-y rounded-xl border-2 border-line bg-paper p-3 font-hand text-xl leading-8"
            value={note} onChange={(e) => setDayLog(date, { note: e.target.value })} placeholder="Anything worth remembering about today?" aria-label="Day note" />
        </section>
      </div>
    </div>
  );
}
