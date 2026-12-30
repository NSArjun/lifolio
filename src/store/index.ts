"use client";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { initialData, type DataState } from "./defaults";
import { migrate, SCHEMA_VERSION } from "./migrations";
import type { Store } from "./types";
import { createCore } from "./slices/core";
import { createPlanner } from "./slices/planner";
import { createHabits } from "./slices/habits";
import { createTrackers } from "./slices/trackers";
import { createDay } from "./slices/day";
import { createGoals } from "./slices/goals";
import { createContent } from "./slices/content";
import { createTrash } from "./trash";

export const STORE_KEY = "lifolio-store";

export const useStore = create<Store>()(
  persist(
    (...a) => ({
      ...initialData(),
      ...createCore(...a),
      ...createPlanner(...a),
      ...createHabits(...a),
      ...createTrackers(...a),
      ...createDay(...a),
      ...createGoals(...a),
      ...createContent(...a),
      ...createTrash(a[0], a[1]),
    }),
    {
      name: STORE_KEY,
      version: SCHEMA_VERSION,
      storage: createJSONStorage(() => localStorage),
      migrate: (persisted, version) => migrate(persisted, version) as unknown as Store,
      merge: (persisted, current) => ({ ...current, ...migrate(persisted, SCHEMA_VERSION) }),
      partialize: (s) => pickData(s),
    },
  ),
);

const DATA_KEYS = Object.keys(initialData()) as (keyof DataState)[];

/** Strip actions; the serialisable data a sync backend or export would see. */
export function pickData(s: Store | DataState): DataState {
  const out = {} as Record<string, unknown>;
  for (const k of DATA_KEYS) out[k] = (s as DataState)[k];
  return out as unknown as DataState;
}

export function exportJSON(): string {
  return JSON.stringify({ app: "lifolio", version: SCHEMA_VERSION, exportedAt: new Date().toISOString(), state: pickData(useStore.getState()) }, null, 2);
}

export type { Store } from "./types";
export type { DataState } from "./defaults";
