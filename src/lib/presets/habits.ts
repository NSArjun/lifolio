import type { Habit, Weekday } from "@/lib/types";
import { ALL_DAYS } from "@/lib/types";

export type HabitPreset = Omit<Habit, "id" | "order" | "createdAt" | "archived"> & { focus: string[] };
const WEEKDAYS: Weekday[] = [1, 2, 3, 4, 5];

export const HABIT_PRESETS: HabitPreset[] = [
  { name: "Morning stretch", icon: "PersonStanding", color: "sage", days: ALL_DAYS, target: { type: "check" }, focus: ["Health"] },
  { name: "Walk outside", icon: "Footprints", color: "sky", days: ALL_DAYS, target: { type: "check" }, focus: ["Health", "Mind"] },
  { name: "Meditate", icon: "Flower2", color: "bubblegum", days: ALL_DAYS, target: { type: "count", count: 10, unit: "min" }, focus: ["Mind"] },
  { name: "Read", icon: "BookOpen", color: "butter", days: ALL_DAYS, target: { type: "count", count: 20, unit: "pages" }, focus: ["Learning", "Mind"] },
  { name: "Deep work block", icon: "Target", color: "coral", days: WEEKDAYS, target: { type: "check" }, focus: ["Work"] },
  { name: "No-spend day", icon: "PiggyBank", color: "mint", days: ALL_DAYS, target: { type: "check" }, focus: ["Money"] },
  { name: "Call someone I love", icon: "Phone", color: "bubblegum", days: [0, 3], target: { type: "check" }, focus: ["Relationships"] },
  { name: "Practice a language", icon: "Languages", color: "sky", days: ALL_DAYS, target: { type: "count", count: 15, unit: "min" }, focus: ["Learning"] },
  { name: "Sketch or make something", icon: "Palette", color: "coral", days: [2, 4, 6], target: { type: "check" }, focus: ["Creativity"] },
  { name: "Gratitude line", icon: "Heart", color: "butter", days: ALL_DAYS, target: { type: "check" }, focus: ["Mind", "Relationships"] },
  { name: "Inbox zero", icon: "Inbox", color: "sage", days: WEEKDAYS, target: { type: "check" }, focus: ["Work"] },
  { name: "Strength training", icon: "Dumbbell", color: "coral", days: [1, 3, 5], target: { type: "check" }, focus: ["Health"] },
];
