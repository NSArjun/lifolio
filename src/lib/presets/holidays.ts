import { addDays, format, getDay, lastDayOfMonth, setDate } from "date-fns";
import type { ColorKey } from "@/lib/types";

type Rule =
  | { kind: "fixed"; md: string; label: string }
  | { kind: "nth"; month: number; weekday: number; n: number; label: string } // n = -1 → last
  | { kind: "easter"; offset: number; label: string };

export interface HolidayRegion { id: string; name: string; rules: Rule[] }

/** "public" = a day off (gazetted); "festival" = a festival or restricted holiday worth marking. */
export type HolidayKind = "public" | "festival";

/**
 * Exact dates for years whose moveable holidays are known, keyed by region then year.
 * India 2027: the 17 gazetted holidays from Department of Personnel & Training O.M.
 * F.No. 12/2/2023-JCA (16 July 2026), Annexure I (Delhi/New Delhi), plus ten widely
 * observed festivals from its Annexure II (restricted holidays). Moon-dependent dates
 * (Id, Muharram, Milad) can shift by a day.
 */
const YEAR_TABLES: Record<string, Record<number, [md: string, label: string, kind: HolidayKind][]>> = {
  in: {
    2027: [
      ["01-14", "Makar Sankranti / Pongal", "festival"],
      ["01-26", "Republic Day", "public"],
      ["03-06", "Maha Shivratri", "festival"],
      ["03-10", "Id-ul-Fitr", "public"],
      ["03-23", "Holi", "public"],
      ["03-26", "Good Friday", "public"],
      ["04-07", "Ugadi / Gudi Padwa", "festival"],
      ["04-14", "Vaisakhi / Vishu", "festival"],
      ["04-15", "Ram Navami", "public"],
      ["04-19", "Mahavir Jayanti", "public"],
      ["05-17", "Id-ul-Zuha (Bakrid)", "public"],
      ["05-20", "Buddha Purnima", "public"],
      ["06-16", "Muharram", "public"],
      ["08-15", "Independence Day", "public"],
      ["08-15", "Milad-un-Nabi", "public"],
      ["08-17", "Raksha Bandhan", "festival"],
      ["08-25", "Janmashtami", "public"],
      ["09-04", "Ganesh Chaturthi", "festival"],
      ["09-12", "Onam", "festival"],
      ["10-02", "Gandhi Jayanti", "public"],
      ["10-09", "Dussehra", "public"],
      ["10-29", "Diwali", "public"],
      ["10-31", "Bhai Dooj", "festival"],
      ["11-04", "Chhath Puja", "festival"],
      ["11-14", "Guru Nanak Jayanti", "public"],
      ["12-24", "Christmas Eve", "festival"],
      ["12-25", "Christmas Day", "public"],
    ],
  },
};

export const HOLIDAY_REGIONS: HolidayRegion[] = [
  { id: "none", name: "No holidays", rules: [] },
  {
    id: "us", name: "United States", rules: [
      { kind: "fixed", md: "01-01", label: "New Year's Day" },
      { kind: "nth", month: 0, weekday: 1, n: 3, label: "Martin Luther King Jr. Day" },
      { kind: "fixed", md: "02-14", label: "Valentine's Day" },
      { kind: "nth", month: 1, weekday: 1, n: 3, label: "Presidents' Day" },
      { kind: "easter", offset: 0, label: "Easter" },
      { kind: "nth", month: 4, weekday: 0, n: 2, label: "Mother's Day" },
      { kind: "nth", month: 4, weekday: 1, n: -1, label: "Memorial Day" },
      { kind: "nth", month: 5, weekday: 0, n: 3, label: "Father's Day" },
      { kind: "fixed", md: "06-19", label: "Juneteenth" },
      { kind: "fixed", md: "07-04", label: "Independence Day" },
      { kind: "nth", month: 8, weekday: 1, n: 1, label: "Labor Day" },
      { kind: "fixed", md: "10-31", label: "Halloween" },
      { kind: "fixed", md: "11-11", label: "Veterans Day" },
      { kind: "nth", month: 10, weekday: 4, n: 4, label: "Thanksgiving" },
      { kind: "fixed", md: "12-25", label: "Christmas Day" },
      { kind: "fixed", md: "12-31", label: "New Year's Eve" },
    ],
  },
  {
    id: "uk", name: "United Kingdom", rules: [
      { kind: "fixed", md: "01-01", label: "New Year's Day" },
      { kind: "easter", offset: -2, label: "Good Friday" },
      { kind: "easter", offset: 1, label: "Easter Monday" },
      { kind: "nth", month: 4, weekday: 1, n: 1, label: "Early May bank holiday" },
      { kind: "nth", month: 4, weekday: 1, n: -1, label: "Spring bank holiday" },
      { kind: "nth", month: 7, weekday: 1, n: -1, label: "Summer bank holiday" },
      { kind: "fixed", md: "11-05", label: "Bonfire Night" },
      { kind: "fixed", md: "12-25", label: "Christmas Day" },
      { kind: "fixed", md: "12-26", label: "Boxing Day" },
    ],
  },
  {
    id: "in", name: "India", rules: [
      { kind: "fixed", md: "01-01", label: "New Year's Day" },
      { kind: "fixed", md: "01-26", label: "Republic Day" },
      { kind: "fixed", md: "08-15", label: "Independence Day" },
      { kind: "fixed", md: "10-02", label: "Gandhi Jayanti" },
      { kind: "fixed", md: "12-25", label: "Christmas" },
    ],
  },
  {
    id: "ca", name: "Canada", rules: [
      { kind: "fixed", md: "01-01", label: "New Year's Day" },
      { kind: "easter", offset: -2, label: "Good Friday" },
      { kind: "fixed", md: "07-01", label: "Canada Day" },
      { kind: "nth", month: 8, weekday: 1, n: 1, label: "Labour Day" },
      { kind: "nth", month: 9, weekday: 1, n: 2, label: "Thanksgiving" },
      { kind: "fixed", md: "11-11", label: "Remembrance Day" },
      { kind: "fixed", md: "12-25", label: "Christmas Day" },
      { kind: "fixed", md: "12-26", label: "Boxing Day" },
    ],
  },
  {
    id: "au", name: "Australia", rules: [
      { kind: "fixed", md: "01-01", label: "New Year's Day" },
      { kind: "fixed", md: "01-26", label: "Australia Day" },
      { kind: "easter", offset: -2, label: "Good Friday" },
      { kind: "easter", offset: 1, label: "Easter Monday" },
      { kind: "fixed", md: "04-25", label: "Anzac Day" },
      { kind: "fixed", md: "12-25", label: "Christmas Day" },
      { kind: "fixed", md: "12-26", label: "Boxing Day" },
    ],
  },
];

/** Anonymous Gregorian computus. */
export function easterSunday(year: number): Date {
  const a = year % 19, b = Math.floor(year / 100), c = year % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31) - 1;
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month, day);
}

function nthWeekday(year: number, month: number, weekday: number, n: number): Date {
  if (n === -1) {
    let d = lastDayOfMonth(new Date(year, month, 1));
    while (getDay(d) !== weekday) d = addDays(d, -1);
    return d;
  }
  let d = new Date(year, month, 1);
  while (getDay(d) !== weekday) d = addDays(d, 1);
  return addDays(d, 7 * (n - 1));
}

export interface ResolvedHoliday { date: string; label: string; color: ColorKey; kind: HolidayKind }

export const HOLIDAY_COLOR: Record<HolidayKind, ColorKey> = { public: "coral", festival: "butter" };

/** Whether `holidaysFor` has exact (moveable-date) holidays for this region and year. */
export const hasExactHolidays = (regionId: string, year: number) => !!YEAR_TABLES[regionId]?.[year];

export function holidaysFor(regionId: string, year: number): ResolvedHoliday[] {
  const table = YEAR_TABLES[regionId]?.[year];
  if (table) return table.map(([md, label, kind]) => ({ date: `${year}-${md}`, label, kind, color: HOLIDAY_COLOR[kind] }));
  const region = HOLIDAY_REGIONS.find((r) => r.id === regionId);
  if (!region) return [];
  return region.rules
    .map((r) => {
      let d: Date;
      if (r.kind === "fixed") {
        const [m, day] = r.md.split("-").map(Number);
        d = setDate(new Date(year, m - 1, 1), day);
      } else if (r.kind === "nth") d = nthWeekday(year, r.month, r.weekday, r.n);
      else d = addDays(easterSunday(year), r.offset);
      const kind: HolidayKind = regionId === "in" ? "public" : "festival";
      return { date: format(d, "yyyy-MM-dd"), label: r.label, kind, color: HOLIDAY_COLOR[kind] };
    })
    .sort((a, b) => a.date.localeCompare(b.date));
}
