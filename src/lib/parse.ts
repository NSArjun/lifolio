import { addDays, getDay, setDate, setMonth } from "date-fns";
import type { ISODate } from "@/lib/types";
import { fromISO, toISO, todayISO } from "@/lib/date";

export interface Parsed {
  title: string;
  /** undefined = not mentioned; null = explicitly Inbox/someday. */
  date?: ISODate | null;
  time?: string;
  duration?: number;
}

const WEEKDAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Natural-ish parsing for Quick Add:
 * "gym tomorrow 7am", "call mum fri at 6:30pm for 20m", "dentist jan 14 9:15",
 * "read in 3 days", "plan trip someday".
 */
export function parseQuick(input: string, base: ISODate = todayISO()): Parsed {
  let text = ` ${input.trim()} `;
  const out: Parsed = { title: "" };
  const baseDate = fromISO(base);
  const take = (re: RegExp, fn: (m: RegExpMatchArray) => void) => {
    const m = text.match(re);
    if (m) { fn(m); text = text.replace(m[0], " "); }
  };

  // Duration: "for 30m", "45 min", "1h", "1.5 hours"
  take(/\s(?:for\s)?(\d+(?:\.\d+)?)\s?(h|hr|hrs|hours?|m|min|mins|minutes?)(?=\s)/i, (m) => {
    const n = parseFloat(m[1]);
    out.duration = Math.round(/^h/i.test(m[2]) ? n * 60 : n);
  });

  // Time: "7am", "7:30 pm", "at 19:00", "noon", "midnight"
  take(/\s(?:at\s)?(\d{1,2})(?::(\d{2}))?\s?(am|pm)(?=\s)/i, (m) => {
    let h = Number(m[1]) % 12;
    if (/pm/i.test(m[3])) h += 12;
    out.time = `${pad(h)}:${m[2] ?? "00"}`;
  });
  if (!out.time) take(/\s(?:at\s)?([01]?\d|2[0-3]):([0-5]\d)(?=\s)/, (m) => (out.time = `${pad(Number(m[1]))}:${m[2]}`));
  if (!out.time) take(/\s(?:at\s)?(noon|midday)(?=\s)/i, () => (out.time = "12:00"));
  if (!out.time) take(/\sat\s(\d{1,2})(?=\s)/i, (m) => {
    const h = Number(m[1]);
    out.time = `${pad(h < 7 ? h + 12 : h)}:00`; // "at 6" → 6pm, "at 9" → 9am
  });

  // Dates
  take(/\s(inbox|someday|sometime|later)(?=\s)/i, () => (out.date = null));
  take(/\s(today|tonight)(?=\s)/i, () => (out.date = base));
  take(/\s(tomorrow|tmrw?|tmr)(?=\s)/i, () => (out.date = toISO(addDays(baseDate, 1))));
  take(/\sin\s(\d+)\s(days?|weeks?)(?=\s)/i, (m) => (out.date = toISO(addDays(baseDate, Number(m[1]) * (/^w/i.test(m[2]) ? 7 : 1)))));
  take(/\s(?:on\s)?(next\s)?(sun|mon|tue|tues|wed|thu|thur|thurs|fri|sat)(?:[a-z]*)(?=\s)/i, (m) => {
    const idx = WEEKDAYS.findIndex((w) => w.startsWith(m[2].toLowerCase().slice(0, 3)));
    let diff = (idx - getDay(baseDate) + 7) % 7;
    if (diff === 0) diff = 7;
    if (m[1]) diff += diff < 7 ? 7 : 0;
    out.date = toISO(addDays(baseDate, diff));
  });
  take(/\s(?:on\s)?(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s(\d{1,2})(?:st|nd|rd|th)?(?=\s)/i, (m) => {
    const month = MONTHS.indexOf(m[1].toLowerCase().slice(0, 3));
    let d = setDate(setMonth(baseDate, month), Number(m[2]));
    if (toISO(d) < base) d = new Date(d.getFullYear() + 1, month, Number(m[2]));
    out.date = toISO(d);
  });

  out.title = text.replace(/\s+/g, " ").replace(/\s(at|on|for)\s*$/i, "").trim();
  return out;
}
