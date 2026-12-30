import type { Habit, HabitLogs, ISODate } from "@/lib/types";
import { addDaysISO, diffDays, weekdayOf } from "@/lib/date";

export const habitGoal = (h: Habit) => (h.target.type === "count" ? Math.max(1, h.target.count) : 1);

export function isHabitDue(h: Habit, iso: ISODate): boolean {
  return !h.archived && h.days.includes(weekdayOf(iso)) && diffDays(iso, h.createdAt) >= 0;
}

export const habitValue = (logs: HabitLogs, habitId: string, iso: ISODate) => logs[habitId]?.[iso] ?? 0;

export function isHabitDone(h: Habit, logs: HabitLogs, iso: ISODate): boolean {
  return habitValue(logs, h.id, iso) >= habitGoal(h);
}

export const getHabitsDue = (habits: Habit[], iso: ISODate) =>
  habits.filter((h) => isHabitDue(h, iso)).sort((a, b) => a.order - b.order);

/**
 * Gentle current streak: consecutive *scheduled* days completed, walking back
 * from `today`. Unscheduled days are skipped. An unfinished today doesn't break
 * the streak (the day isn't over yet).
 */
export function getStreak(h: Habit, logs: HabitLogs, today: ISODate, maxLookback = 3660): number {
  let streak = 0;
  for (let i = 0; i < maxLookback; i++) {
    const d = addDaysISO(today, -i);
    if (diffDays(d, h.createdAt) < 0) break;
    if (!h.days.includes(weekdayOf(d))) continue;
    if (isHabitDone(h, logs, d)) streak++;
    else if (i === 0) continue;
    else break;
  }
  return streak;
}

/** Lifetime total of completed days. Never decreases when a streak breaks. */
export function getLifetimeTotal(h: Habit, logs: HabitLogs): number {
  const goal = habitGoal(h);
  return Object.values(logs[h.id] ?? {}).filter((v) => v >= goal).length;
}

export function getBestStreak(habits: Habit[], logs: HabitLogs, today: ISODate): { habit?: Habit; streak: number } {
  let best: { habit?: Habit; streak: number } = { streak: 0 };
  for (const h of habits) {
    if (h.archived) continue;
    const s = getStreak(h, logs, today);
    if (s > best.streak) best = { habit: h, streak: s };
  }
  return best;
}

/** Count of completions in the `days` days ending at `today`. */
export function getRecentCount(h: Habit, logs: HabitLogs, today: ISODate, days = 35): number {
  let n = 0;
  for (let i = 0; i < days; i++) if (isHabitDone(h, logs, addDaysISO(today, -i))) n++;
  return n;
}

/** Share (0–1) of due habits completed on a day; null if none were due. */
export function getHabitCompletion(habits: Habit[], logs: HabitLogs, iso: ISODate): number | null {
  const due = getHabitsDue(habits, iso);
  if (!due.length) return null;
  return due.filter((h) => isHabitDone(h, logs, iso)).length / due.length;
}

/** Longest run of completed scheduled days ever, up to `today`. Unfinished today doesn't break it. */
export function getLongestStreak(h: Habit, logs: HabitLogs, today: ISODate): number {
  let best = 0, run = 0;
  const span = diffDays(today, h.createdAt);
  for (let i = 0; i <= span; i++) {
    const d = addDaysISO(h.createdAt, i);
    if (!h.days.includes(weekdayOf(d))) continue;
    if (isHabitDone(h, logs, d)) best = Math.max(best, ++run);
    else if (d !== today) run = 0;
  }
  return best;
}

/**
 * Share (0–1) of scheduled days completed in the `days` days ending at `today`.
 * Today only counts once it's done. Null if nothing was due.
 */
export function getCompletionRate(h: Habit, logs: HabitLogs, today: ISODate, days = 30): number | null {
  let due = 0, done = 0;
  for (let i = 0; i < days; i++) {
    const d = addDaysISO(today, -i);
    if (!isHabitDue(h, d)) continue;
    const ok = isHabitDone(h, logs, d);
    if (i === 0 && !ok) continue;
    due++;
    if (ok) done++;
  }
  return due ? done / due : null;
}

/** Completion share of all due habit-days per week, oldest first. `date` is the week's first day. */
export function getWeeklyCompletion(habits: Habit[], logs: HabitLogs, today: ISODate, weeks: number, weekStart: number): { date: ISODate; value: number | null }[] {
  const start = addDaysISO(today, -((weekdayOf(today) - weekStart + 7) % 7));
  return Array.from({ length: weeks }, (_, w) => {
    const first = addDaysISO(start, -7 * (weeks - 1 - w));
    let due = 0, done = 0;
    for (let i = 0; i < 7; i++) {
      const d = addDaysISO(first, i);
      if (d > today) break;
      for (const h of habits) {
        if (!isHabitDue(h, d)) continue;
        const ok = isHabitDone(h, logs, d);
        if (d === today && !ok) continue;
        due++;
        if (ok) done++;
      }
    }
    return { date: first, value: due ? done / due : null };
  });
}

/** Completion share per weekday (index 0 = Sunday) over the last `days` days. */
export function getWeekdayCompletion(habits: Habit[], logs: HabitLogs, today: ISODate, days = 56): (number | null)[] {
  const due = Array<number>(7).fill(0), done = Array<number>(7).fill(0);
  for (let i = 1; i < days; i++) {
    const d = addDaysISO(today, -i);
    const w = weekdayOf(d);
    for (const h of habits) {
      if (!isHabitDue(h, d)) continue;
      due[w]++;
      if (isHabitDone(h, logs, d)) done[w]++;
    }
  }
  return due.map((n, w) => (n ? done[w] / n : null));
}

export interface HabitPeriod {
  /** Scheduled habit-days completed / scheduled. */
  done: number;
  due: number;
  rate: number | null;
  /** Days where every scheduled habit was done. */
  perfect: number;
}

/** Totals for the `days` days ending on `end` (inclusive). Like `getCompletionRate`, an unfinished last day isn't a miss. */
export function getPeriodStats(habits: Habit[], logs: HabitLogs, end: ISODate, days = 30): HabitPeriod {
  let done = 0, due = 0, perfect = 0;
  for (let i = 0; i < days; i++) {
    const d = addDaysISO(end, -i);
    const list = getHabitsDue(habits, d);
    if (!list.length) continue;
    const n = list.filter((h) => isHabitDone(h, logs, d)).length;
    done += n;
    // The last day may still be in progress: only what's already done counts there.
    due += i === 0 ? n : list.length;
    if (n === list.length) perfect++;
  }
  return { done, due, rate: due ? done / due : null, perfect };
}
