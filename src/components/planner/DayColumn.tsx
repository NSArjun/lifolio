"use client";
import clsx from "clsx";
import { labelChip } from "@/lib/theme/labels";
import { useDroppable } from "@dnd-kit/core";
import { format } from "date-fns";
import { Inbox } from "lucide-react";
import type { ISODate, Task } from "@/lib/types";
import { useStore } from "@/store";
import { fromISO } from "@/lib/date";
import { effectiveRegion, getDayLabels, getInbox, getTasksForDate } from "@/lib/selectors";
import { BG } from "@/lib/theme/colors";
import { InlineAdd } from "@/components/tasks/InlineAdd";
import { DraggableTask } from "./DraggableTask";

/** One day of the week view (or the Inbox when `date` is null). Drop target. */
export function DayColumn({ date, today, onOpen, onOpenDay }: { date: ISODate | null; today: ISODate; onOpen: (t: Task) => void; onOpenDay?: (d: ISODate) => void }) {
  const tasks = useStore((s) => s.tasks);
  const special = useStore((s) => s.specialDates);
  const region = useStore((s) => effectiveRegion(s.settings));
  const { setNodeRef, isOver } = useDroppable({ id: date ?? "inbox", data: { date } });
  const list = date ? getTasksForDate(tasks, date) : getInbox(tasks);
  const labels = date ? getDayLabels(date, special, region) : [];
  const isToday = date === today;

  return (
    <section
      ref={setNodeRef}
      aria-label={date ? format(fromISO(date), "EEEE MMMM d") : "Inbox"}
      className={clsx(
        "flex min-h-[16rem] flex-col rounded-card border-2 border-line p-3.5 shadow-hard transition-transform",
        isToday ? "bg-butter/45" : date ? "bg-card" : "bg-sky/30",
        isOver && "-translate-y-1 shadow-hard-lg",
      )}
    >
      <header className="mb-2">
        {date ? (
          <button type="button" onClick={() => onOpenDay?.(date)} className="flex w-full items-end gap-2 text-left">
            <span className="font-display text-5xl font-extrabold leading-none tabular-nums">{format(fromISO(date), "d")}</span>
            <span className="pb-1">
              <span className="block text-sm font-bold">{format(fromISO(date), "EEEE")}</span>
              {isToday && <span className="block text-[11px] font-bold uppercase tracking-wider">Today</span>}
            </span>
          </button>
        ) : (
          <h3 className="flex items-center gap-2 font-display text-2xl font-extrabold"><Inbox size={20} /> Inbox</h3>
        )}
        {labels.map((l) => (
          <span key={l.label} className={clsx("mt-1 mr-1 inline-block rounded-full border-[1.5px] px-2 text-[11px] font-bold", labelChip(l.kind, l.color))}>{l.label}</span>
        ))}
        {!date && <p className="text-xs text-muted">Undated plans. Drag onto a day when you&apos;re ready.</p>}
      </header>
      <ul className="flex-1 space-y-0.5">
        {list.map((t) => <DraggableTask key={t.id} task={t} date={date} onOpen={onOpen} />)}
      </ul>
      <InlineAdd date={date} placeholder="Add a plan" />
    </section>
  );
}
