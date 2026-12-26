import type { CharmId } from "@/lib/presets/charms";
import type { DataState } from "@/store/defaults";
import type { ISODate } from "@/lib/types";
import { getStreak } from "./habits";
import { allTargetsHit } from "./trackers";
import { countCompletedTasks } from "./tasks";
import { isGoalComplete } from "./goals";

export type CharmInput = Pick<
  DataState,
  "journal" | "habits" | "habitLogs" | "trackers" | "trackerEntries" | "goals" | "dayLogs" | "tasks" | "weeklyResets" | "charms"
>;

/**
 * Milestone charms newly earned (not already in `s.charms`). Secret charms
 * (bee, coffee, moon, cake) are unlocked by their easter eggs directly.
 */
export function checkCharmUnlocks(s: CharmInput, today: ISODate): CharmId[] {
  const earned: CharmId[] = [];
  const has = (id: CharmId) => !!s.charms[id];
  const check = (id: CharmId, cond: () => boolean) => { if (!has(id) && cond()) earned.push(id); };

  check("pen", () => Object.values(s.journal).some((e) => e.text.trim().length > 0 || e.scrapbook.length > 0));
  check("campfire", () => s.habits.some((h) => getStreak(h, s.habitLogs, today) >= 7));
  check("rainbow", () => allTargetsHit(s.trackers, s.trackerEntries, today));
  check("mountain", () => s.goals.some(isGoalComplete));
  check("palette", () => Object.values(s.dayLogs).filter((d) => d.mood !== undefined).length >= 30);
  check("snail", () => countCompletedTasks(s.tasks) >= 100);
  check("broom", () => Object.values(s.weeklyResets).some((r) => !!r.completedAt));
  return earned;
}
