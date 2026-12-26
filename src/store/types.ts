import type { StateCreator } from "zustand";
import type { DataState } from "./defaults";
import type { PlannerActions } from "./slices/planner";
import type { HabitActions } from "./slices/habits";
import type { TrackerActions } from "./slices/trackers";
import type { DayActions } from "./slices/day";
import type { GoalActions } from "./slices/goals";
import type { ContentActions } from "./slices/content";
import type { CoreActions } from "./slices/core";

/** Returned by every delete so the undo toast can put things back. */
export type Restore = () => void;

export type Store = DataState &
  CoreActions & PlannerActions & HabitActions & TrackerActions & DayActions & GoalActions & ContentActions;

export type Slice<T> = StateCreator<Store, [["zustand/persist", unknown]], [], T>;

export const stamp = () => ({ updatedAt: new Date().toISOString() });

/** Remove by id, returning a restore closure that re-inserts at the same index. */
export function removeWithRestore<K extends keyof DataState>(
  get: () => Store,
  set: (p: Partial<Store>) => void,
  key: K,
  id: string,
): Restore {
  const list = get()[key] as unknown as { id: string }[];
  const index = list.findIndex((x) => x.id === id);
  if (index < 0) return () => {};
  const item = list[index];
  set({ [key]: list.filter((x) => x.id !== id), ...stamp() } as Partial<Store>);
  return () => {
    const cur = get()[key] as unknown as { id: string }[];
    if (cur.some((x) => x.id === id)) return;
    const next = [...cur];
    next.splice(Math.min(index, next.length), 0, item);
    set({ [key]: next, ...stamp() } as Partial<Store>);
  };
}

export const nextOrder = (list: { order: number }[]) => (list.length ? Math.max(...list.map((x) => x.order)) + 1 : 0);
