import { format } from "date-fns";
import type { DataState } from "@/store/defaults";
import type { ColorKey, ISODate } from "@/lib/types";
import { BUILTIN_QUOTES } from "@/lib/presets/quotes";
import { addDaysISO, formatTime, fromISO } from "@/lib/date";
import {
  getBestStreak, getHabitCompletion, getHabitsDue, getPeriodStats, getQuoteOfDay, getQuotePool, getStreak,
  getTasksForDate, isHabitDone, isTaskDone, pickForDate,
} from "@/lib/selectors";

/** Everything the four Android home-screen widgets show. Plain JSON, read natively. */
export interface WidgetSnapshot {
  date: ISODate;
  dateLabel: string;
  habits: { done: number; total: number; items: { name: string; done: boolean; streak: number; color: ColorKey }[] };
  tasks: { done: number; total: number; items: { title: string; time: string; done: boolean }[] };
  stats: { rate30: number | null; perfect30: number; bestStreak: number; bestHabit: string; week: (number | null)[]; dayPct: number };
  quote: { text: string; author: string };
  journal: { written: boolean; prompt: string };
}

const BLOCKS = "▁▂▃▄▅▆▇█";
/** A tiny text sparkline for the stats widget: one block per day, "·" where nothing was due. */
export const sparkline = (values: (number | null)[]) => values.map((v) => (v === null ? "·" : BLOCKS[Math.round(v * (BLOCKS.length - 1))])).join("");

export function buildWidgetSnapshot(s: DataState, today: ISODate): WidgetSnapshot {
  const habits = s.habits.filter((h) => !h.archived).sort((a, b) => a.order - b.order);
  const due = getHabitsDue(habits, today);
  const habitItems = due.map((h) => ({ name: h.name, done: isHabitDone(h, s.habitLogs, today), streak: getStreak(h, s.habitLogs, today), color: h.color }));

  const dayTasks = getTasksForDate(s.tasks, today)
    .map((t) => ({ title: t.title, time: t.time ? formatTime(t.time, s.settings.timeFormat) : "", done: isTaskDone(t, today), sort: t.time ?? "99" }))
    .sort((a, b) => Number(a.done) - Number(b.done) || a.sort.localeCompare(b.sort));

  const period = getPeriodStats(habits, s.habitLogs, today, 30);
  const best = getBestStreak(habits, s.habitLogs, today);
  const week = Array.from({ length: 7 }, (_, i) => getHabitCompletion(habits, s.habitLogs, addDaysISO(today, i - 6)));
  const done = habitItems.filter((h) => h.done).length + dayTasks.filter((t) => t.done).length;
  const total = habitItems.length + dayTasks.length;

  const pool = getQuotePool([...BUILTIN_QUOTES, ...s.quotes], s.settings.quoteSources, s.favoriteQuotes);
  const quote = getQuoteOfDay(pool, today).quote;
  const entry = s.journal[today];
  const prompts = s.journalPrompts;

  return {
    date: today,
    dateLabel: format(fromISO(today), "EEEE, d MMM"),
    habits: { done: habitItems.filter((h) => h.done).length, total: habitItems.length, items: habitItems },
    tasks: { done: dayTasks.filter((t) => t.done).length, total: dayTasks.length, items: dayTasks.map(({ sort: _s, ...t }) => t) },
    stats: { rate30: period.rate, perfect30: period.perfect, bestStreak: best.streak, bestHabit: best.habit?.name ?? "", week, dayPct: total ? done / total : 0 },
    quote: { text: quote?.text ?? "Small steps, every day.", author: quote?.author ?? "" },
    journal: { written: !!entry && (entry.text.trim().length > 0 || entry.scrapbook.length > 0), prompt: prompts.length ? prompts[pickForDate(prompts, today, "journal")] : "" },
  };
}
