"use client";
import Link from "next/link";
import { AnimatePresence } from "framer-motion";
import { CalendarClock, ListTodo, Sparkles } from "lucide-react";
import type { ISODate } from "@/lib/types";
import { useStore } from "@/store";
import { formatTime, relativeLabel } from "@/lib/date";
import { getComingUp, getEventsForDate, getInbox, getTodosForDate } from "@/lib/selectors";
import { BG } from "@/lib/theme/colors";
import { TaskRow } from "@/components/tasks/TaskRow";
import { InlineAdd } from "@/components/tasks/InlineAdd";
import { DashCard } from "./DashCard";

/** Today's timed events. */
export function ScheduleCard({ date }: { date: ISODate }) {
  const tasks = useStore((s) => s.tasks);
  const events = getEventsForDate(tasks, date);
  return (
    <DashCard id="schedule" title="Schedule" icon={<CalendarClock size={18} />}>
      <ul className="flex-1">
        <AnimatePresence initial={false}>{events.map((t) => <TaskRow key={t.id} task={t} date={date} compact />)}</AnimatePresence>
        {!events.length && <li className="py-2 text-hand text-xl text-muted">No plans with a time. Breathe.</li>}
      </ul>
      <InlineAdd date={date} withTime defaultTime="09:00" placeholder="Add an event…" />
    </DashCard>
  );
}

/** Untimed to-dos for the day. */
export function TodosCard({ date }: { date: ISODate }) {
  const tasks = useStore((s) => s.tasks);
  const todos = getTodosForDate(tasks, date);
  const inbox = getInbox(tasks).length;
  return (
    <DashCard id="todos" title="To-dos" icon={<ListTodo size={18} />}>
      <ul className="flex-1">
        <AnimatePresence initial={false}>{todos.map((t) => <TaskRow key={t.id} task={t} date={date} compact />)}</AnimatePresence>
        {!todos.length && <li className="py-2 text-hand text-xl text-muted">Nothing on the list yet.</li>}
      </ul>
      <InlineAdd date={date} placeholder="Add a to-do…" />
      <p className="mt-3 border-t-2 border-dashed border-line/25 pt-2 text-xs font-semibold text-muted">
        {inbox} undated in your Inbox · <Link href="/planner" className="text-ink underline underline-offset-2">see Planner</Link>
      </p>
    </DashCard>
  );
}

/** The next 5 items across future days. */
export function ComingUpCard({ date }: { date: ISODate }) {
  const tasks = useStore((s) => s.tasks);
  const categories = useStore((s) => s.categories);
  const fmt = useStore((s) => s.settings.timeFormat);
  const items = getComingUp(tasks, date, 5);
  return (
    <DashCard id="coming" title="Coming up" icon={<Sparkles size={18} />}>
      <ul className="space-y-2">
        {items.map(({ task, date: d }) => {
          const cat = categories.find((c) => c.id === task.categoryId);
          return (
            <li key={`${task.id}-${d}`} className="flex items-center gap-2.5">
              <span className={`h-2.5 w-2.5 shrink-0 rounded-full border-[1.5px] border-line ${cat ? BG[cat.color] : "bg-paper"}`} aria-hidden />
              <span className="min-w-0 flex-1 truncate text-[15px] font-medium">{task.title}</span>
              <span className="shrink-0 rounded-full border-2 border-line bg-paper px-2 text-[11px] font-bold">{relativeLabel(d, date)}{task.time ? ` · ${formatTime(task.time, fmt)}` : ""}</span>
            </li>
          );
        })}
        {!items.length && <li className="text-hand text-xl text-muted">The road ahead is wide open.</li>}
      </ul>
    </DashCard>
  );
}
