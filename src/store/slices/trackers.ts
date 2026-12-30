import type { ISODate, Tracker, TrackerValue } from "@/lib/types";
import { uid } from "@/lib/id";
import { nextOrder, stamp, type Restore, type Slice } from "../types";
import { moveToTrash } from "../trash";

export type NewTracker = Omit<Tracker, "id" | "order" | "archived">;

export interface TrackerActions {
  addTracker: (t: NewTracker) => string;
  updateTracker: (id: string, patch: Partial<Tracker>) => void;
  deleteTracker: (id: string) => Restore;
  /** `undefined` clears the entry. */
  setTrackerValue: (id: string, iso: ISODate, value: TrackerValue | undefined) => void;
  reorderTrackers: (ids: string[]) => void;
}

export const createTrackers: Slice<TrackerActions> = (set, get) => ({
  addTracker: (t) => {
    const id = uid("tr");
    set((s) => ({ trackers: [...s.trackers, { ...t, id, archived: false, order: nextOrder(s.trackers) }], ...stamp() }));
    return id;
  },
  updateTracker: (id, patch) => set((s) => ({ trackers: s.trackers.map((t) => (t.id === id ? { ...t, ...patch } : t)), ...stamp() })),
  deleteTracker: (id) => {
    const s = get();
    const index = s.trackers.findIndex((t) => t.id === id);
    if (index < 0) return () => {};
    const { [id]: entries, ...rest } = s.trackerEntries;
    return moveToTrash(get, set, "tracker", index, s.trackers[index], { trackers: s.trackers.filter((t) => t.id !== id), trackerEntries: rest }, entries);
  },
  setTrackerValue: (id, iso, value) =>
    set((s) => {
      const log = { ...(s.trackerEntries[id] ?? {}) };
      if (value === undefined || value === "" || (Array.isArray(value) && !value.length)) delete log[iso];
      else log[iso] = value;
      return { trackerEntries: { ...s.trackerEntries, [id]: log }, ...stamp() };
    }),
  reorderTrackers: (ids) =>
    set((s) => ({ trackers: s.trackers.map((t) => ({ ...t, order: ids.indexOf(t.id) < 0 ? t.order : ids.indexOf(t.id) })), ...stamp() })),
});
