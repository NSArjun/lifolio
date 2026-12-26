import type { ISODate, Task } from "@/lib/types";
import { addDaysISO, diffDays, weekdayOf } from "@/lib/date";

/** Does this task occur on `iso` (respecting recurrence)? Inbox tasks never do. */
export function occursOn(task: Task, iso: ISODate): boolean {
  if (!task.date) return false;
  const r = task.recurrence;
  if (r.type === "none") return task.date === iso;
  const since = diffDays(iso, task.date);
  if (since < 0) return false;
  switch (r.type) {
    case "daily": return true;
    case "weekly": return since % 7 === 0;
    case "days": return r.days.includes(weekdayOf(iso));
    case "interval": return r.every > 0 && since % r.every === 0;
  }
}

export function isTaskDone(task: Task, iso: ISODate): boolean {
  return task.recurrence.type === "none" ? task.done : !!task.doneDates?.includes(iso);
}

const byTimeThenOrder = (a: Task, b: Task) =>
  (a.time ?? "99:99").localeCompare(b.time ?? "99:99") || a.order - b.order;

export function getTasksForDate(tasks: Task[], iso: ISODate): Task[] {
  return tasks.filter((t) => occursOn(t, iso)).sort(byTimeThenOrder);
}

export const getEventsForDate = (tasks: Task[], iso: ISODate) => getTasksForDate(tasks, iso).filter((t) => !!t.time);
export const getTodosForDate = (tasks: Task[], iso: ISODate) => getTasksForDate(tasks, iso).filter((t) => !t.time);
export const getInbox = (tasks: Task[]) => tasks.filter((t) => !t.date).sort((a, b) => a.order - b.order);

/** Next `limit` occurrences strictly after `from`, scanning up to `horizon` days ahead. */
export function getComingUp(tasks: Task[], from: ISODate, limit = 5, horizon = 60) {
  const out: { task: Task; date: ISODate }[] = [];
  for (let i = 1; i <= horizon && out.length < limit; i++) {
    const d = addDaysISO(from, i);
    for (const t of getTasksForDate(tasks, d)) {
      if (!isTaskDone(t, d)) out.push({ task: t, date: d });
      if (out.length >= limit) break;
    }
  }
  return out;
}

export function countCompletedTasks(tasks: Task[]): number {
  return tasks.reduce((n, t) => n + (t.recurrence.type === "none" ? (t.done ? 1 : 0) : t.doneDates?.length ?? 0), 0);
}
