import { format } from "date-fns";
import type { ColorKey, DayLog, EnergyScale, Habit, HabitLogs, ISODate, MoodScale, Task, Tracker, TrackerEntries } from "@/lib/types";
import { addDaysISO, weekdayOf } from "@/lib/date";
import { getHabitCompletion, habitGoal, habitValue, isHabitDue } from "./habits";
import { trackerNumeric, formatTrackerValue } from "./trackers";

export type PixelMetric =
  | { kind: "mood" } | { kind: "energy" } | { kind: "habits" } | { kind: "tasks" }
  | { kind: "habit"; id: string } | { kind: "tracker"; id: string };

export interface PixelInput {
  dayLogs: Record<ISODate, DayLog>;
  moodScale: MoodScale;
  energyScale: EnergyScale;
  habits: Habit[];
  habitLogs: HabitLogs;
  trackers: Tracker[];
  trackerEntries: TrackerEntries;
  tasks?: Task[];
}

/** A colored day: `level` is 0–1 intensity for ramps; mood uses its own level color. */
export interface Pixel { color: ColorKey; level: number; label: string; bucket: number; /** raw count, for tasks and habits */ count?: number }

/** Steps used to quantise ramp metrics into a readable legend. */
export const RAMP_STEPS = 5;
const bucketOf = (x: number) => Math.min(RAMP_STEPS - 1, Math.floor(x * RAMP_STEPS));

/** Tasks completed per day (one-offs by the day they were ticked, recurring by each done date). Cached per tasks array. */
const doneCache = new WeakMap<Task[], { byDay: Record<ISODate, number>; max: number }>();
export function tasksDoneByDay(tasks: Task[]): { byDay: Record<ISODate, number>; max: number } {
  const hit = doneCache.get(tasks);
  if (hit) return hit;
  const byDay: Record<ISODate, number> = {};
  for (const t of tasks) {
    if (t.recurrence.type === "none") {
      if (!t.done) continue;
      const d = t.doneAt ? format(new Date(t.doneAt), "yyyy-MM-dd") : t.date;
      if (d) byDay[d] = (byDay[d] ?? 0) + 1;
    } else for (const d of t.doneDates ?? []) byDay[d] = (byDay[d] ?? 0) + 1;
  }
  const out = { byDay, max: Math.max(3, ...Object.values(byDay)) };
  doneCache.set(tasks, out);
  return out;
}

export function trackerRange(t: Tracker, entries: Record<ISODate, unknown> | undefined): [number, number] {
  if (t.type === "boolean") return [0, 1];
  if (t.type === "scale") return [t.min ?? 1, t.max ?? (t.scaleLabels?.length ?? 5)];
  const vals = Object.values(entries ?? {}).map((v) => trackerNumeric(t, v as never)).filter((n): n is number => n !== null);
  const lo = t.min ?? (vals.length ? Math.min(...vals) : 0);
  const hi = Math.max(t.max ?? t.target ?? 0, vals.length ? Math.max(...vals) : 1);
  return [Math.min(lo, hi - 1), hi];
}

export function pixelFor(s: PixelInput, m: PixelMetric, iso: ISODate, range?: [number, number]): Pixel | null {
  if (m.kind === "mood") {
    const i = s.dayLogs[iso]?.mood;
    const lvl = i === undefined ? undefined : s.moodScale.levels[i];
    if (!lvl) return null;
    return { color: lvl.color, level: 1, label: lvl.label, bucket: i! };
  }
  if (m.kind === "energy") {
    const e = s.dayLogs[iso]?.energy;
    if (e === undefined) return null;
    const { min, max, labels } = s.energyScale;
    const x = max > min ? (e - min) / (max - min) : 1;
    return { color: "butter", level: x, label: labels[e - min] ?? String(e), bucket: bucketOf(x) };
  }
  if (m.kind === "habits") {
    const c = getHabitCompletion(s.habits, s.habitLogs, iso);
    const anyLogged = s.habits.some((h) => (s.habitLogs[h.id]?.[iso] ?? 0) > 0);
    if (c === null || (c === 0 && !anyLogged)) return null;
    return { color: "mint", level: c, label: `${Math.round(c * 100)}% of habits`, bucket: bucketOf(c) };
  }
  if (m.kind === "tasks") {
    const { byDay, max } = tasksDoneByDay(s.tasks ?? []);
    const n = byDay[iso] ?? 0;
    if (!n) return null;
    const x = Math.min(1, n / max);
    return { color: "sky", level: x, label: `${n} ${n === 1 ? "task" : "tasks"} done`, bucket: bucketOf(x), count: n };
  }
  if (m.kind === "habit") {
    const h = s.habits.find((x) => x.id === m.id);
    if (!h) return null;
    const v = habitValue(s.habitLogs, h.id, iso);
    if (v <= 0) return null;
    const goal = habitGoal(h);
    const x = Math.min(1, v / goal);
    const label = h.target.type === "count" ? `${v}/${goal} ${h.target.unit}` : isHabitDue(h, iso) ? "Done" : "Done (bonus day)";
    return { color: h.color, level: x, label, bucket: bucketOf(x), count: x >= 1 ? 1 : 0 };
  }
  const t = s.trackers.find((x) => x.id === m.id);
  const v = t ? s.trackerEntries[t.id]?.[iso] : undefined;
  const n = t ? trackerNumeric(t, v) : null;
  if (!t || n === null) return null;
  const [lo, hi] = range ?? trackerRange(t, s.trackerEntries[t.id]);
  let x = hi > lo ? (n - lo) / (hi - lo) : 1;
  if (t.direction === "lower") x = 1 - x;
  x = Math.max(0, Math.min(1, x));
  return { color: t.color, level: x, label: formatTrackerValue(t, v!), bucket: bucketOf(x) };
}

const rangeFor = (s: PixelInput, m: PixelMetric) => {
  if (m.kind !== "tracker") return undefined;
  const t = s.trackers.find((x) => x.id === m.id);
  return t ? trackerRange(t, s.trackerEntries[t.id]) : undefined;
};

export interface PixelStats { logged: number; longestRun: number; distribution: number[] }

/** Days logged, longest run of consecutive logged days, and counts per bucket. */
export function pixelStats(s: PixelInput, m: PixelMetric, year: number, buckets: number): PixelStats {
  const range = rangeFor(s, m);
  const distribution = Array<number>(buckets).fill(0);
  let logged = 0, run = 0, longestRun = 0;
  for (let d = `${year}-01-01`; d.startsWith(String(year)); d = addDaysISO(d, 1)) {
    const p = pixelFor(s, m, d, range);
    if (p) {
      logged++;
      run++;
      longestRun = Math.max(longestRun, run);
      distribution[Math.min(buckets - 1, p.bucket)]++;
    } else run = 0;
  }
  return { logged, longestRun, distribution };
}

export interface PixelInsights {
  /** "total" metrics (tasks, a single habit) sum counts; the rest average a 0–1 score. */
  mode: "total" | "average";
  months: { value: number | null; logged: number }[];
  weekdays: (number | null)[];
  /** Days of the year that have passed (or the whole year if it's over). */
  elapsed: number;
  total: number;
  average: number | null;
  /** Last 30 days vs the 30 before, same unit as `average` (or daily totals). */
  recent: number | null;
  previous: number | null;
}

/** Month, weekday and trend summaries for the Year in Pixels sidebar. */
export function pixelInsights(s: PixelInput, m: PixelMetric, year: number, today: ISODate): PixelInsights {
  const range = rangeFor(s, m);
  const mode = m.kind === "tasks" || m.kind === "habit" ? "total" : "average";
  const levels = s.moodScale.levels.length;
  const score = (p: Pixel) => (mode === "total" ? p.count ?? 0 : m.kind === "mood" ? p.bucket / Math.max(1, levels - 1) : p.level);
  const sum = Array<number>(12).fill(0), n = Array<number>(12).fill(0);
  const wSum = Array<number>(7).fill(0), wN = Array<number>(7).fill(0);
  let total = 0, all = 0, elapsed = 0;
  for (let d = `${year}-01-01`; d.startsWith(String(year)) && d <= today; d = addDaysISO(d, 1)) {
    elapsed++;
    const p = pixelFor(s, m, d, range);
    if (!p) continue;
    const v = score(p);
    const mo = Number(d.slice(5, 7)) - 1, w = weekdayOf(d);
    sum[mo] += v; n[mo]++;
    wSum[w] += v; wN[w]++;
    total += v; all++;
  }
  const window = (from: number, to: number) => {
    let t = 0, c = 0;
    for (let i = from; i < to; i++) {
      const p = pixelFor(s, m, addDaysISO(today, -i), range);
      if (p) { t += score(p); c++; }
    }
    return mode === "total" ? t / 30 : c ? t / c : null;
  };
  return {
    mode,
    months: sum.map((v, i) => ({ value: n[i] ? (mode === "total" ? v : v / n[i]) : null, logged: n[i] })),
    weekdays: wSum.map((v, i) => (mode === "total" ? v : wN[i] ? v / wN[i] : null)),
    elapsed,
    total,
    average: all ? total / all : null,
    recent: window(0, 30),
    previous: window(30, 60),
  };
}
