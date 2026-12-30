import type { CharmId } from "@/lib/presets/charms";
import type { DataState } from "@/store/defaults";
import type { ISODate } from "@/lib/types";
import { getStreak } from "./habits";
import { allTargetsHit, isTargetHit, isTrackerDue } from "./trackers";
import { countCompletedTasks } from "./tasks";
import { isGoalComplete } from "./goals";

export type CharmInput = Pick<
  DataState,
  "journal" | "habits" | "habitLogs" | "trackers" | "trackerEntries" | "goals" | "dayLogs" | "tasks" | "weeklyResets" | "charms"
>;

type Progress = { current: number; target: number; unit: string };

const journalDays = (s: CharmInput) => Object.values(s.journal).filter((e) => e.text.trim() || e.scrapbook.length).length;
const moodDays = (s: CharmInput) => Object.values(s.dayLogs).filter((d) => d.mood !== undefined).length;
const resets = (s: CharmInput) => Object.values(s.weeklyResets).filter((r) => !!r.completedAt).length;
const bestStreak = (s: CharmInput, today: ISODate) => Math.max(0, ...s.habits.filter((h) => !h.archived).map((h) => getStreak(h, s.habitLogs, today)));
const capped = (current: number, target: number, unit: string): Progress => ({ current: Math.min(current, target), target, unit });

/** Count-based milestones: earned once `current` reaches `target`. Rainbow is checked per day instead. */
const MILESTONES: Partial<Record<CharmId, (s: CharmInput, today: ISODate) => Progress>> = {
  pen: (s) => capped(journalDays(s), 10, "journal days"),
  campfire: (s, t) => capped(bestStreak(s, t), 7, "day streak"),
  broom: (s) => capped(resets(s), 4, "weekly resets"),
  clover: (s, t) => capped(bestStreak(s, t), 30, "day streak"),
  mountain: (s) => capped(s.goals.filter(isGoalComplete).length, 3, "goals complete"),
  snail: (s) => capped(countCompletedTasks(s.tasks), 250, "plans done"),
  palette: (s) => capped(moodDays(s), 100, "mood days"),
};

/**
 * Milestone charms newly earned (not already in `s.charms`). Easter-egg charms
 * (bee, coffee, moon, cake) are unlocked by their easter eggs directly.
 */
export function checkCharmUnlocks(s: CharmInput, today: ISODate): CharmId[] {
  const earned: CharmId[] = [];
  for (const [id, fn] of Object.entries(MILESTONES) as [CharmId, NonNullable<(typeof MILESTONES)[CharmId]>][]) {
    if (s.charms[id]) continue;
    const p = fn(s, today);
    if (p.current >= p.target) earned.push(id);
  }
  if (!s.charms.rainbow && allTargetsHit(s.trackers, s.trackerEntries, today)) earned.push("rainbow");
  return earned;
}

/** How far along a milestone charm is (for the back of its card). Easter eggs have none. */
export function charmProgress(id: CharmId, s: CharmInput, today: ISODate): Progress | null {
  if (id === "rainbow") {
    const due = s.trackers.filter((t) => isTrackerDue(t, today) && (t.target !== undefined || t.type === "boolean"));
    return { current: due.filter((t) => isTargetHit(t, s.trackerEntries[t.id]?.[today])).length, target: Math.max(1, due.length), unit: "targets today" };
  }
  return MILESTONES[id]?.(s, today) ?? null;
}
