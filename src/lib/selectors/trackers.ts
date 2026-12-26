import type { ISODate, Tracker, TrackerEntries, TrackerValue } from "@/lib/types";
import { addDaysISO, diffDays, fromISO, minutesOf, weekdayOf } from "@/lib/date";

export const isTrackerDue = (t: Tracker, iso: ISODate) => !t.archived && t.days.includes(weekdayOf(iso));

/** Numeric reading of a value for charts/stats; null for non-numeric (text). */
export function trackerNumeric(t: Tracker, v: TrackerValue | undefined): number | null {
  if (v === undefined || v === null || v === "") return null;
  switch (t.type) {
    case "boolean": return v ? 1 : 0;
    case "time": return typeof v === "string" && /^\d{1,2}:\d{2}$/.test(v) ? minutesOf(v) : null;
    case "tags": return Array.isArray(v) ? v.length : null;
    case "text": return null;
    default: return typeof v === "number" && Number.isFinite(v) ? v : null;
  }
}

export const isNumericTracker = (t: Tracker) => t.type !== "text";

export function isTargetHit(t: Tracker, v: TrackerValue | undefined): boolean {
  if (t.type === "boolean") return v === true;
  if (t.type === "tags") return Array.isArray(v) && v.length > 0;
  if (t.type === "text") return typeof v === "string" && v.trim().length > 0;
  const n = trackerNumeric(t, v);
  if (n === null) return false;
  if (t.target === undefined) return true;
  return t.direction === "higher" ? n >= t.target : n <= t.target;
}

/** Progress toward target, 0–1 (direction-aware). */
export function trackerProgress(t: Tracker, v: TrackerValue | undefined): number {
  const n = trackerNumeric(t, v);
  if (n === null) return 0;
  if (t.type === "boolean") return n;
  if (!t.target) return n > 0 ? 1 : 0;
  if (t.direction === "lower") return n <= t.target ? 1 : Math.max(0, 1 - (n - t.target) / t.target);
  return Math.min(1, n / t.target);
}

export interface TrackerStats {
  count: number;
  total: number;
  average: number | null;
  min: number | null;
  max: number | null;
  targetHitDays: number;
  series: { date: ISODate; value: number | null }[];
  monthlyAverage: Record<string, number>; // "yyyy-MM" → avg
}

export function getTrackerStats(t: Tracker, entries: TrackerEntries, from: ISODate, to: ISODate): TrackerStats {
  const log = entries[t.id] ?? {};
  const series: TrackerStats["series"] = [];
  const buckets: Record<string, number[]> = {};
  let total = 0, count = 0, hit = 0;
  let min: number | null = null, max: number | null = null;
  const span = diffDays(to, from);
  for (let i = 0; i <= span; i++) {
    const d = addDaysISO(from, i);
    const n = trackerNumeric(t, log[d]);
    series.push({ date: d, value: n });
    if (n === null) continue;
    count++; total += n;
    min = min === null ? n : Math.min(min, n);
    max = max === null ? n : Math.max(max, n);
    if (isTargetHit(t, log[d])) hit++;
    (buckets[d.slice(0, 7)] ??= []).push(n);
  }
  const monthlyAverage = Object.fromEntries(
    Object.entries(buckets).map(([m, xs]) => [m, xs.reduce((a, b) => a + b, 0) / xs.length]),
  );
  return { count, total, average: count ? total / count : null, min, max, targetHitDays: hit, series, monthlyAverage };
}

/** All due trackers with targets hit on a day (for the 🌈 charm). */
export function allTargetsHit(trackers: Tracker[], entries: TrackerEntries, iso: ISODate): boolean {
  const due = trackers.filter((t) => isTrackerDue(t, iso) && (t.target !== undefined || t.type === "boolean"));
  return due.length > 0 && due.every((t) => isTargetHit(t, entries[t.id]?.[iso]));
}

export function formatTrackerValue(t: Tracker, v: TrackerValue | undefined): string {
  if (v === undefined || v === "") return "—";
  switch (t.type) {
    case "boolean": return v ? "Yes" : "No";
    case "tags": return Array.isArray(v) ? v.join(", ") || "—" : "—";
    case "scale": {
      const n = Number(v), min = t.min ?? 1;
      return t.scaleLabels?.[n - min] ?? String(n);
    }
    case "duration": {
      const n = Number(v);
      return n >= 60 ? `${Math.floor(n / 60)}h ${n % 60 ? `${n % 60}m` : ""}`.trim() : `${n}m`;
    }
    case "time": case "text": return String(v);
    default: {
      const n = Number(v);
      const s = n >= 10000 ? n.toLocaleString() : String(Math.round(n * 10) / 10);
      return t.unit === "$" ? `$${s}` : s;
    }
  }
}

export const monthKey = (iso: ISODate) => iso.slice(0, 7);
export const monthLabel = (key: string) => fromISO(`${key}-01`).toLocaleString("en", { month: "short" });
