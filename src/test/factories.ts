import type { Habit, Task, Tracker } from "@/lib/types";
import { ALL_DAYS } from "@/lib/types";

export const habit = (p: Partial<Habit> = {}): Habit => ({
  id: "h1", name: "Read", icon: "BookOpen", color: "butter", days: ALL_DAYS, target: { type: "check" },
  archived: false, order: 0, createdAt: "2027-01-01", ...p,
});

export const task = (p: Partial<Task> = {}): Task => ({
  id: "t1", title: "Task", date: "2027-01-10", done: false, recurrence: { type: "none" }, order: 0,
  createdAt: "2027-01-01T00:00:00.000Z", ...p,
});

export const tracker = (p: Partial<Tracker> = {}): Tracker => ({
  id: "tr1", name: "Water", icon: "Droplet", color: "sky", type: "count", target: 8, direction: "higher",
  days: ALL_DAYS, widget: "icons", pinned: true, heroChip: true, archived: false, order: 0, ...p,
});
