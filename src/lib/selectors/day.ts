import type { DayLog, Habit, HabitLogs, ISODate, JournalEntry, Task, TrackerEntries } from "@/lib/types";
import { getTasksForDate, isTaskDone } from "./tasks";
import { getHabitsDue, isHabitDone } from "./habits";

export interface DayProgress {
  tasksDone: number;
  tasksTotal: number;
  habitsDone: number;
  habitsTotal: number;
  done: number;
  total: number;
  /** 0–1. A day with nothing planned is 0, not 100%. */
  pct: number;
}

export function getDayProgress(tasks: Task[], habits: Habit[], logs: HabitLogs, iso: ISODate): DayProgress {
  const dayTasks = getTasksForDate(tasks, iso);
  const due = getHabitsDue(habits, iso);
  const tasksDone = dayTasks.filter((t) => isTaskDone(t, iso)).length;
  const habitsDone = due.filter((h) => isHabitDone(h, logs, iso)).length;
  const total = dayTasks.length + due.length;
  const done = tasksDone + habitsDone;
  return { tasksDone, tasksTotal: dayTasks.length, habitsDone, habitsTotal: due.length, done, total, pct: total ? done / total : 0 };
}

export interface ActivityInput {
  tasks: Task[];
  habits: Habit[];
  habitLogs: HabitLogs;
  trackerEntries: TrackerEntries;
  dayLogs: Record<ISODate, DayLog>;
  journal: Record<ISODate, JournalEntry>;
}

/** Raw count of logged actions for a day. */
export function getActivityCount(s: ActivityInput, iso: ISODate): number {
  let n = 0;
  for (const t of getTasksForDate(s.tasks, iso)) if (isTaskDone(t, iso)) n++;
  for (const h of s.habits) if ((s.habitLogs[h.id]?.[iso] ?? 0) > 0) n++;
  for (const id in s.trackerEntries) if (s.trackerEntries[id][iso] !== undefined) n++;
  const d = s.dayLogs[iso];
  if (d?.mood !== undefined) n++;
  if (d?.energy !== undefined) n++;
  if (d?.note?.trim()) n++;
  if (s.journal[iso]?.text.trim()) n += 2;
  return n;
}

/** 0 (nothing) → 4 (very active). */
export function getActivityLevel(s: ActivityInput, iso: ISODate): 0 | 1 | 2 | 3 | 4 {
  const n = getActivityCount(s, iso);
  if (n === 0) return 0;
  if (n <= 3) return 1;
  if (n <= 7) return 2;
  if (n <= 11) return 3;
  return 4;
}

/** A day counts as "logged" in Year in Pixels if a mood was recorded. */
export const isDayLogged = (logs: Record<ISODate, DayLog>, iso: ISODate) => logs[iso]?.mood !== undefined;
