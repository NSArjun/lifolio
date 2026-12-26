import type { ColorKey, ISODate, SpecialDate } from "@/lib/types";
import { holidaysFor } from "@/lib/presets/holidays";

export interface DayLabel { label: string; color: ColorKey; kind: string }

const cache = new Map<string, ReturnType<typeof holidaysFor>>();
function holidays(region: string, year: number) {
  const k = `${region}:${year}`;
  if (!cache.has(k)) cache.set(k, holidaysFor(region, year));
  return cache.get(k)!;
}

/** Holidays + the user's special dates that fall on `iso`. */
export function getDayLabels(iso: ISODate, special: SpecialDate[], region: string): DayLabel[] {
  const year = Number(iso.slice(0, 4));
  const md = iso.slice(5);
  const out: DayLabel[] = holidays(region, year).filter((h) => h.date === iso).map((h) => ({ label: h.label, color: h.color, kind: "holiday" }));
  for (const s of special) if ((s.recurring && s.date === md) || (!s.recurring && s.date === iso)) out.push({ label: s.label, color: s.color, kind: s.kind });
  return out;
}

/** Every labelled date in a year, sorted. */
export function getYearLabels(year: number, special: SpecialDate[], region: string): (DayLabel & { date: ISODate })[] {
  const out = holidays(region, year).map((h) => ({ ...h, kind: "holiday" }));
  for (const s of special) {
    const date = s.recurring ? `${year}-${s.date}` : s.date;
    if (date.startsWith(String(year))) out.push({ date, label: s.label, color: s.color, kind: s.kind });
  }
  return out.sort((a, b) => a.date.localeCompare(b.date));
}
