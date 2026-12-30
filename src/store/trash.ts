import { format } from "date-fns";
import type { Goal, GoalStep, ID, JournalEntry, TrashEntry, TrashKind } from "@/lib/types";
import { fromISO } from "@/lib/date";
import { uid } from "@/lib/id";
import type { DataState } from "./defaults";
import { stamp, type Restore, type Store } from "./types";

/** Deleted things can be restored for this many days. */
export const TRASH_DAYS = 30;
const DAY = 86_400_000;

type Get = () => Store;
type Set = (p: Partial<Store>) => void;

/** Collections that are plain `{ id }` lists in the store. */
export type ListKind = Extract<TrashKind, "tasks" | "goals" | "quotes" | "vision" | "categories" | "goalCategories" | "specialDates">;

export const TRASH_NOUN: Record<TrashKind, string> = {
  tasks: "Plan", goals: "Goal", quotes: "Quote", vision: "Vision piece", categories: "Plan category",
  goalCategories: "Goal category", specialDates: "Special date", habit: "Habit", tracker: "Tracker", journal: "Journal page", step: "Goal step",
};

function labelFor(kind: TrashKind, item: Record<string, unknown>): string {
  if (kind === "journal") return format(fromISO((item as unknown as JournalEntry).date), "EEEE, MMM d, yyyy");
  if (kind === "vision") return (item.text as string) || `${item.kind} piece`;
  const v = item.title ?? item.name ?? item.label ?? item.text;
  return typeof v === "string" && v.trim() ? v : TRASH_NOUN[kind];
}

/** Entries still inside the restore window. */
export const liveTrash = (trash: TrashEntry[], now = Date.now()) => trash.filter((t) => now - Date.parse(t.deletedAt) < TRASH_DAYS * DAY);

/** Days left before an entry is gone for good (at least 0). */
export const daysLeft = (t: TrashEntry, now = Date.now()) => Math.max(0, Math.ceil(TRASH_DAYS - (now - Date.parse(t.deletedAt)) / DAY));

/**
 * Apply `removal` and record the deleted item in the recycle bin. Returns the
 * undo closure the toast uses; undoing also takes the entry out of the bin.
 */
export function moveToTrash(get: Get, set: Set, kind: TrashKind, index: number, item: unknown, removal: Partial<Store>, extra?: unknown): Restore {
  const entry: TrashEntry = { id: uid("bin"), kind, label: labelFor(kind, item as Record<string, unknown>), deletedAt: new Date().toISOString(), index, item, extra };
  set({ ...removal, trash: [entry, ...liveTrash(get().trash)], ...stamp() });
  return () => { restoreEntry(get, set, entry.id); };
}

/** Remove a plain list item by id into the recycle bin. */
export function trashFromList(get: Get, set: Set, key: ListKind, id: ID): Restore {
  const list = get()[key] as unknown as { id: string }[];
  const index = list.findIndex((x) => x.id === id);
  if (index < 0) return () => {};
  return moveToTrash(get, set, key, index, list[index], { [key]: list.filter((x) => x.id !== id) } as Partial<Store>);
}

const insertAt = <T extends { id: string }>(list: T[], index: number, item: T) => {
  if (list.some((x) => x.id === item.id)) return list;
  const next = [...list];
  next.splice(Math.min(index, next.length), 0, item);
  return next;
};

export type RestoreResult = "restored" | "missing" | "needs-goal";

/** Put a bin entry back where it came from. A goal step needs its goal to exist. */
export function restoreEntry(get: Get, set: Set, id: ID): RestoreResult {
  const s = get();
  const e = s.trash.find((t) => t.id === id);
  if (!e) return "missing";
  const trash = s.trash.filter((t) => t.id !== id);
  const patch: Partial<DataState> = { trash };
  switch (e.kind) {
    case "habit":
      patch.habits = insertAt(s.habits, e.index, e.item as DataState["habits"][number]);
      if (e.extra) patch.habitLogs = { ...s.habitLogs, [(e.item as { id: string }).id]: e.extra as DataState["habitLogs"][string] };
      break;
    case "tracker":
      patch.trackers = insertAt(s.trackers, e.index, e.item as DataState["trackers"][number]);
      if (e.extra) patch.trackerEntries = { ...s.trackerEntries, [(e.item as { id: string }).id]: e.extra as DataState["trackerEntries"][string] };
      break;
    case "journal": {
      const entry = e.item as JournalEntry;
      patch.journal = { ...s.journal, [entry.date]: entry };
      break;
    }
    case "step": {
      const { goalId } = e.extra as { goalId: ID };
      if (!s.goals.some((g) => g.id === goalId)) return "needs-goal";
      patch.goals = s.goals.map((g: Goal) => {
        if (g.id !== goalId) return g;
        const steps = insertAt(g.steps, e.index, e.item as GoalStep);
        const done = steps.length > 0 && steps.every((x) => x.done);
        return { ...g, steps, completedAt: done ? g.completedAt ?? new Date().toISOString() : undefined };
      });
      break;
    }
    default:
      (patch as Record<string, unknown>)[e.kind] = insertAt(s[e.kind] as unknown as { id: string }[], e.index, e.item as { id: string });
  }
  set({ ...patch, ...stamp() } as Partial<Store>);
  return "restored";
}

export interface TrashActions {
  restoreFromTrash: (id: ID) => RestoreResult;
  /** Permanently delete one entry. */
  purgeTrash: (id: ID) => void;
  emptyTrash: () => void;
}

export const createTrash = (set: Set, get: Get): TrashActions => ({
  restoreFromTrash: (id) => restoreEntry(get, set, id),
  purgeTrash: (id) => set({ trash: get().trash.filter((t) => t.id !== id), ...stamp() }),
  emptyTrash: () => set({ trash: [], ...stamp() }),
});
