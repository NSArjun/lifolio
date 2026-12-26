import type { DataState } from "@/store/defaults";
import { initialData } from "@/store/defaults";
import { HABIT_PRESETS } from "@/lib/presets/habits";
import { TRACKER_PRESETS } from "@/lib/presets/trackers";
import { GOAL_TEMPLATES } from "@/lib/presets/scales";
import { addDaysISO, todayISO } from "@/lib/date";
import type { DayLog, Goal, Habit, HabitLogs, JournalEntry, Tracker, TrackerEntries } from "@/lib/types";
import { rng } from "./rng";
import { demoTasks } from "./tasks";
import { demoJournal, demoVision } from "./journal";

const DAYS_BACK = 80;

/** Build a complete, realistic sample state anchored on `today`. */
export function buildDemoData(today = todayISO(), keep?: Partial<DataState>): DataState {
  const r = rng(2027);
  const base = initialData();
  const start = addDaysISO(today, -DAYS_BACK);

  const habits: Habit[] = [0, 1, 2, 3, 4, 9].map((pi, i) => {
    const { focus: _f, ...p } = HABIT_PRESETS[pi];
    return { ...p, id: `demo-h${i}`, order: i, archived: false, createdAt: start };
  });
  const habitLogs: HabitLogs = {};
  habits.forEach((h, hi) => {
    const log: Record<string, number> = {};
    const reliability = [0.82, 0.7, 0.62, 0.75, 0.68, 0.9][hi];
    for (let i = DAYS_BACK; i >= 1; i--) {
      const d = addDaysISO(today, -i);
      if (r.chance(i < 10 && hi === 0 ? 0.99 : reliability)) log[d] = h.target.type === "count" ? h.target.count : 1;
    }
    if (hi < 2) log[today] = 1;
    habitLogs[h.id] = log;
  });

  const trackers: Tracker[] = [0, 1, 2, 4, 5, 7].map((pi, i) => ({ ...TRACKER_PRESETS[pi], id: `demo-tr${i}`, order: i, archived: false }));
  const trackerEntries: TrackerEntries = {};
  trackers.forEach((t) => (trackerEntries[t.id] = {}));
  for (let i = DAYS_BACK; i >= 0; i--) {
    const d = addDaysISO(today, -i);
    const isToday = i === 0;
    const e = (k: number, v: number | string[] | undefined) => v !== undefined && (trackerEntries[trackers[k].id][d] = v);
    e(0, isToday ? 5 : r.int(4, 10));
    if (!isToday) {
      e(1, r.int(12, 17) / 2);
      e(2, r.int(30, 130) * 100);
      if (r.chance(0.7)) e(3, r.int(2, 10) * 15);
      e(4, r.int(4, 14) * 15);
      if (r.chance(0.45)) e(5, [r.pick(["Run", "Yoga", "Lift", "Swim", "Bike"])]);
    } else e(1, 7.5);
  }

  const dayLogs: Record<string, DayLog> = {};
  let mood = 3;
  for (let i = DAYS_BACK; i >= 1; i--) {
    const d = addDaysISO(today, -i);
    if (!r.chance(0.86)) continue;
    mood = Math.max(0, Math.min(4, mood + r.pick([-1, 0, 0, 1, 1, -1, 0])));
    dayLogs[d] = { mood, energy: Math.max(1, Math.min(5, mood + r.int(0, 2))) };
    if (r.chance(0.35)) dayLogs[d].note = r.pick(["Long walk at lunch.", "Called Mum.", "Tired but proud.", "Great focus block this morning.", "Rainy, cozy, slow.", "New recipe worked!"]);
  }
  dayLogs[today] = { mood: 3, energy: 4, intention: "Calm and unhurried" };

  const goals: Goal[] = GOAL_TEMPLATES.slice(0, 4).map((g, gi) => ({
    id: `demo-g${gi}`,
    title: g.title,
    why: g.why,
    color: g.color,
    categoryId: ["gc-health", "gc-growth", "gc-money", "gc-adventure"][gi],
    order: gi,
    createdAt: `${start}T09:00:00.000Z`,
    steps: g.steps.map((text, si) => ({
      id: `demo-g${gi}s${si}`,
      text,
      month: Math.min(11, Math.round((si * 11) / Math.max(1, g.steps.length - 1))),
      done: si < [2, 1, 1, 0][gi],
    })),
  }));

  return {
    ...base,
    ...keep,
    profile: { ...base.profile, name: "Sam", focusAreas: ["Health", "Mind", "Learning"], onboarded: true, birthday: "06-14", ...keep?.profile },
    settings: { ...base.settings, holidayRegion: "us", ...keep?.settings },
    habits,
    habitLogs,
    trackers,
    trackerEntries,
    dayLogs,
    goals,
    tasks: demoTasks(today, r),
    journal: demoJournal(today) as Record<string, JournalEntry>,
    vision: demoVision(),
    quotes: [{ id: "demo-q1", text: "Make it simple, but significant.", author: "Me, on a good day", source: "mine" }],
    favoriteQuotes: ["lf-2", "lf-18"],
    specialDates: [
      { id: "demo-sd1", date: "06-14", label: "My birthday", kind: "birthday", recurring: true, color: "bubblegum" },
      { id: "demo-sd2", date: "09-03", label: "Anniversary", kind: "anniversary", recurring: true, color: "coral" },
    ],
    updatedAt: new Date().toISOString(),
  };
}
