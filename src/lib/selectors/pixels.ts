import type { ColorKey, DayLog, EnergyScale, Habit, HabitLogs, ISODate, MoodScale, Tracker, TrackerEntries } from "@/lib/types";
import { addDaysISO } from "@/lib/date";
import { getHabitCompletion } from "./habits";
import { trackerNumeric, formatTrackerValue } from "./trackers";

export type PixelMetric = { kind: "mood" } | { kind: "energy" } | { kind: "habits" } | { kind: "tracker"; id: string };

export interface PixelInput {
  dayLogs: Record<ISODate, DayLog>;
  moodScale: MoodScale;
  energyScale: EnergyScale;
  habits: Habit[];
  habitLogs: HabitLogs;
  trackers: Tracker[];
  trackerEntries: TrackerEntries;
}

/** A colored day: `level` is 0–1 intensity for ramps; mood uses its own level color. */
export interface Pixel { color: ColorKey; level: number; label: string; bucket: number }

/** Steps used to quantise ramp metrics into a readable legend. */
export const RAMP_STEPS = 5;
const bucketOf = (x: number) => Math.min(RAMP_STEPS - 1, Math.floor(x * RAMP_STEPS));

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

export interface PixelStats { logged: number; longestRun: number; distribution: number[] }

/** Days logged, longest run of consecutive logged days, and counts per bucket. */
export function pixelStats(s: PixelInput, m: PixelMetric, year: number, buckets: number): PixelStats {
  const range = m.kind === "tracker" ? (() => { const t = s.trackers.find((x) => x.id === m.id); return t ? trackerRange(t, s.trackerEntries[t.id]) : undefined; })() : undefined;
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
