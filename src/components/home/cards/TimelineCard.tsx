"use client";
import clsx from "clsx";
import { Clock } from "lucide-react";
import { useRef, useState } from "react";
import type { ISODate } from "@/lib/types";
import { useStore } from "@/store";
import { useNow } from "@/lib/hooks/useNow";
import { formatHour, formatTime, hhmmOf, minutesOf, todayISO } from "@/lib/date";
import { getEventsForDate, isTaskDone } from "@/lib/selectors";
import { BG } from "@/lib/theme/colors";
import { DashCard } from "./DashCard";

/** Horizontal day track: event markers, live "now", hover tooltips, click to add. */
export function TimelineCard({ date }: { date: ISODate }) {
  const now = useNow();
  const { timelineStart: a, timelineEnd: b, timeFormat } = useStore((s) => s.settings);
  const tasks = useStore((s) => s.tasks);
  const categories = useStore((s) => s.categories);
  const addTask = useStore((s) => s.addTask);
  const events = getEventsForDate(tasks, date);
  const track = useRef<HTMLDivElement>(null);
  const [pending, setPending] = useState<{ time: string; left: number } | null>(null);
  const [title, setTitle] = useState("");
  const span = (b - a) * 60;
  const pos = (min: number) => Math.max(0, Math.min(100, ((min - a * 60) / span) * 100));
  const isToday = date === todayISO(now);
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const next = isToday ? events.find((e) => minutesOf(e.time!) >= nowMin && !isTaskDone(e, date)) : events.find((e) => !isTaskDone(e, date));

  const onTrackClick = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest("[data-event]")) return;
    const r = track.current!.getBoundingClientRect();
    const frac = (e.clientX - r.left) / r.width;
    const min = Math.round((a * 60 + frac * span) / 15) * 15;
    setPending({ time: hhmmOf(Math.max(a * 60, Math.min(b * 60 - 15, min))), left: frac * 100 });
    setTitle("");
  };

  return (
    <DashCard id="timeline" title="Timeline" icon={<Clock size={18} />}
      action={<p className="text-sm font-semibold text-muted">{next ? <>Next: <span className="text-ink">{next.title}</span> at {formatTime(next.time, timeFormat)}</> : "Nothing else scheduled"}</p>}>
      <div className="flex flex-1 flex-col justify-center py-2">
        <div ref={track} onClick={onTrackClick} className="relative h-16 cursor-copy rounded-2xl border-2 border-line bg-paper" role="group" aria-label="Day timeline. Click empty space to add an event.">
          {Array.from({ length: b - a + 1 }, (_, i) => (
            <span key={i} className="absolute top-0 h-full border-l border-dashed border-line/20" style={{ left: `${(i / (b - a)) * 100}%` }} />
          ))}
          {events.map((ev) => {
            const start = minutesOf(ev.time!);
            const cat = categories.find((c) => c.id === ev.categoryId);
            const w = Math.max(1.6, (((ev.duration ?? 30) / span) * 100));
            return (
              <div key={ev.id} data-event tabIndex={0} className="group absolute top-2 h-10" style={{ left: `${pos(start)}%`, width: `${w}%` }} aria-label={`${ev.title} at ${formatTime(ev.time, timeFormat)}`}>
                <div className={clsx("h-full rounded-lg border-2 border-line shadow-hard-xs", cat ? BG[cat.color] : "bg-sky", isTaskDone(ev, date) && "opacity-50")} />
                <div role="tooltip" className="pointer-events-none absolute bottom-full left-0 z-10 mb-1.5 whitespace-nowrap rounded-xl border-2 border-line bg-paper px-2.5 py-1 text-xs font-semibold opacity-0 shadow-hard-sm transition-opacity group-hover:opacity-100 group-focus:opacity-100">
                  {formatTime(ev.time, timeFormat)} · {ev.title}{ev.duration ? ` · ${ev.duration} min` : ""}
                </div>
              </div>
            );
          })}
          {isToday && nowMin >= a * 60 && nowMin <= b * 60 && (
            <div className="pointer-events-none absolute -top-2 bottom-[-8px] w-0.5 bg-coral-deep" style={{ left: `${pos(nowMin)}%` }} aria-label="Now">
              <span className="absolute -left-[5px] -top-1 h-3 w-3 rounded-full border-2 border-line bg-coral" />
            </div>
          )}
          {pending && (
            <form className="absolute top-full z-20 mt-2 flex items-center gap-1.5 rounded-xl border-2 border-line bg-paper p-1.5 shadow-hard-sm" style={{ left: `min(${pending.left}%, calc(100% - 260px))` }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={(e) => { e.preventDefault(); if (title.trim()) addTask({ title: title.trim(), date, time: pending.time, duration: 30 }); setPending(null); }}>
              <span className="px-1 text-xs font-bold">{formatTime(pending.time, timeFormat)}</span>
              <input autoFocus aria-label="New event title" className="w-36 rounded-lg border-2 border-line bg-card px-2 py-0.5 text-sm" value={title} onChange={(e) => setTitle(e.target.value)} onKeyDown={(e) => e.key === "Escape" && setPending(null)} placeholder="What's happening?" />
              <button type="submit" className="pill bg-mint py-0.5 text-xs on-pastel">Add</button>
            </form>
          )}
        </div>
        <div className="mt-1.5 flex justify-between text-[11px] font-bold text-muted">
          {Array.from({ length: Math.floor((b - a) / 2) + 1 }, (_, i) => a + i * 2).map((h) => <span key={h}>{formatHour(h, timeFormat)}</span>)}
        </div>
      </div>
    </DashCard>
  );
}
