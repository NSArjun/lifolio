import type { Tracker } from "@/lib/types";
import { ALL_DAYS } from "@/lib/types";

export type TrackerPreset = Omit<Tracker, "id" | "order" | "archived">;

export const TRACKER_PRESETS: TrackerPreset[] = [
  { name: "Water", icon: "Droplet", color: "sky", type: "count", unit: "glasses", target: 8, max: 12, direction: "higher", days: ALL_DAYS, widget: "icons", pinned: true, heroChip: true },
  { name: "Sleep", icon: "Moon", color: "bubblegum", type: "number", unit: "hours", min: 0, max: 12, step: 0.5, target: 8, direction: "higher", days: ALL_DAYS, widget: "slider", pinned: true, heroChip: true },
  { name: "Steps", icon: "Footprints", color: "sage", type: "number", unit: "steps", min: 0, step: 500, target: 8000, direction: "higher", days: ALL_DAYS, widget: "input", pinned: true, heroChip: false },
  { name: "Reading", icon: "BookOpen", color: "butter", type: "count", unit: "pages", target: 20, step: 5, direction: "higher", days: ALL_DAYS, widget: "stepper", pinned: false, heroChip: false },
  { name: "Focus", icon: "Timer", color: "coral", type: "duration", unit: "min", target: 120, step: 15, direction: "higher", days: [1, 2, 3, 4, 5], widget: "ring", pinned: true, heroChip: false },
  { name: "Screen time", icon: "Smartphone", color: "mint", type: "duration", unit: "min", target: 120, step: 15, direction: "lower", days: ALL_DAYS, widget: "stepper", pinned: false, heroChip: false },
  { name: "Spending", icon: "Wallet", color: "coral", type: "number", unit: "$", min: 0, step: 1, target: 30, direction: "lower", days: ALL_DAYS, widget: "input", pinned: false, heroChip: false },
  { name: "Workout", icon: "Dumbbell", color: "sage", type: "tags", tagOptions: ["Run", "Yoga", "Lift", "Swim", "Bike", "Dance"], direction: "higher", days: ALL_DAYS, widget: "input", pinned: false, heroChip: false },
  { name: "Bedtime", icon: "BedDouble", color: "sky", type: "time", direction: "lower", days: ALL_DAYS, widget: "input", pinned: false, heroChip: false },
  { name: "Stress", icon: "Gauge", color: "bubblegum", type: "scale", min: 1, max: 5, scaleLabels: ["Calm", "Light", "Medium", "High", "Maxed"], direction: "lower", days: ALL_DAYS, widget: "slider", pinned: false, heroChip: false },
];
