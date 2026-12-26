import {
  addDays, differenceInCalendarDays, format, getDay, getDayOfYear, getDaysInYear, isValid, parse,
  startOfWeek,
} from "date-fns";
import type { ISODate, Weekday } from "@/lib/types";

export const ISO = "yyyy-MM-dd";

export const toISO = (d: Date): ISODate => format(d, ISO);
/** Parse a `yyyy-MM-dd` as a *local* date (never UTC-shifted). */
export const fromISO = (iso: ISODate): Date => parse(iso, ISO, new Date(2000, 0, 1));
export const isISO = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && isValid(fromISO(s));
export const todayISO = (now: Date = new Date()): ISODate => toISO(now);
export const addDaysISO = (iso: ISODate, n: number): ISODate => toISO(addDays(fromISO(iso), n));
export const weekdayOf = (iso: ISODate): Weekday => getDay(fromISO(iso)) as Weekday;
export const diffDays = (a: ISODate, b: ISODate) => differenceInCalendarDays(fromISO(a), fromISO(b));

export function weekOf(iso: ISODate, weekStartsOn: Weekday): ISODate[] {
  const start = startOfWeek(fromISO(iso), { weekStartsOn });
  return Array.from({ length: 7 }, (_, i) => toISO(addDays(start, i)));
}
export const weekStartISO = (iso: ISODate, weekStartsOn: Weekday) => weekOf(iso, weekStartsOn)[0];

/** Weekday indices ordered from the user's week start. */
export const orderedWeekdays = (weekStartsOn: Weekday): Weekday[] =>
  Array.from({ length: 7 }, (_, i) => ((weekStartsOn + i) % 7) as Weekday);

export const WEEKDAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const WEEKDAY_LONG = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function formatTime(hhmm: string | undefined, fmt: "12h" | "24h"): string {
  if (!hhmm) return "";
  const [h, m] = hhmm.split(":").map(Number);
  if (fmt === "24h") return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  const suffix = h >= 12 ? "pm" : "am";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return m === 0 ? `${h12}${suffix}` : `${h12}:${String(m).padStart(2, "0")}${suffix}`;
}

export const formatHour = (h: number, fmt: "12h" | "24h") =>
  fmt === "24h" ? `${String(h % 24).padStart(2, "0")}` : `${h % 12 === 0 ? 12 : h % 12}${h % 24 >= 12 ? "p" : "a"}`;

export const minutesOf = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};
export const hhmmOf = (minutes: number) =>
  `${String(Math.floor(minutes / 60) % 24).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

export function dayOfYear(iso: ISODate) {
  const d = fromISO(iso);
  return { day: getDayOfYear(d), total: getDaysInYear(d) };
}

/** Fraction (0–1) of `year` elapsed at `iso`. Before → 0, after → 1. */
export function yearProgress(iso: ISODate, year: number): number {
  const d = fromISO(iso);
  if (d.getFullYear() < year) return 0;
  if (d.getFullYear() > year) return 1;
  const { day, total } = dayOfYear(iso);
  return day / total;
}

export function relativeLabel(iso: ISODate, today: ISODate): string {
  const n = diffDays(iso, today);
  if (n === 0) return "Today";
  if (n === 1) return "Tomorrow";
  if (n === -1) return "Yesterday";
  if (n > 1 && n < 7) return format(fromISO(iso), "EEEE");
  if (n >= 7 && n < 14) return "Next week";
  if (n < 0) return `${-n} days ago`;
  return format(fromISO(iso), "MMM d");
}

export function greetingFor(hour: number): string {
  if (hour < 5) return "Still up";
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  if (hour < 21) return "Good evening";
  return "Good night";
}

export type TimeOfDay = "morning" | "afternoon" | "evening" | "night";
export function timeOfDay(hour: number): TimeOfDay {
  if (hour >= 5 && hour < 11) return "morning";
  if (hour >= 11 && hour < 17) return "afternoon";
  if (hour >= 17 && hour < 21) return "evening";
  return "night";
}
