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
