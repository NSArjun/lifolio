import type { ColorKey, ISODate, Settings, SpecialDate } from "@/lib/types";
import { holidaysFor } from "@/lib/presets/holidays";

export interface DayLabel { label: string; color: ColorKey; kind: string }

const cache = new Map<string, ReturnType<typeof holidaysFor>>();
function holidays(region: string, year: number) {
  const k = `${region}:${year}`;
  if (!cache.has(k)) cache.set(k, holidaysFor(region, year));
  return cache.get(k)!;
}

/** The holiday region in effect: the Indian calendar style always uses India's list. */
export const effectiveRegion = (s: Pick<Settings, "calendarStyle" | "holidayRegion">) => (s.calendarStyle === "indian" ? "in" : s.holidayRegion);

/** Saturdays and Sundays, marked as days off in the Indian calendar style. */
export const isWeekendISO = (iso: ISODate) => { const d = new Date(`${iso}T12:00:00`).getDay(); return d === 0 || d === 6; };

/** Holidays + the user's special dates that fall on `iso`. */
export function getDayLabels(iso: ISODate, special: SpecialDate[], region: string): DayLabel[] {
  const year = Number(iso.slice(0, 4));
  const md = iso.slice(5);
  const out: DayLabel[] = holidays(region, year).filter((h) => h.date === iso).map((h) => ({ label: h.label, color: h.color, kind: h.kind === "public" ? "holiday" : "festival" }));
  for (const s of special) if ((s.recurring && s.date === md) || (!s.recurring && s.date === iso)) out.push({ label: s.label, color: s.color, kind: s.kind });
  return out;
}

/** Every labelled date in a year, sorted. */
export function getYearLabels(year: number, special: SpecialDate[], region: string): (DayLabel & { date: ISODate })[] {
  const out: (DayLabel & { date: ISODate })[] = holidays(region, year).map((h) => ({ date: h.date, label: h.label, color: h.color, kind: h.kind === "public" ? "holiday" : "festival" }));
  for (const s of special) {
    const date = s.recurring ? `${year}-${s.date}` : s.date;
    if (date.startsWith(String(year))) out.push({ date, label: s.label, color: s.color, kind: s.kind });
  }
  return out.sort((a, b) => a.date.localeCompare(b.date));
}
