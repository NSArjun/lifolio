import type { StateCreator } from "zustand";
import type { DataState } from "./defaults";
import type { PlannerActions } from "./slices/planner";
import type { HabitActions } from "./slices/habits";
import type { TrackerActions } from "./slices/trackers";
import type { DayActions } from "./slices/day";
import type { GoalActions } from "./slices/goals";
import type { ContentActions } from "./slices/content";
import type { CoreActions } from "./slices/core";
import type { TrashActions } from "./trash";

/** Returned by every delete so the undo toast can put things back. */
export type Restore = () => void;

export type Store = DataState &
  CoreActions & PlannerActions & HabitActions & TrackerActions & DayActions & GoalActions & ContentActions & TrashActions;

export type Slice<T> = StateCreator<Store, [["zustand/persist", unknown]], [], T>;

export const stamp = () => ({ updatedAt: new Date().toISOString() });

export const nextOrder = (list: { order: number }[]) => (list.length ? Math.max(...list.map((x) => x.order)) + 1 : 0);
