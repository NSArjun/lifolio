import type { Category, ISODate, SpecialDate, Task, WeeklyReset } from "@/lib/types";
import { uid } from "@/lib/id";
import { nextOrder, stamp, type Restore, type Slice } from "../types";
import { trashFromList } from "../trash";

export type NewTask = Partial<Omit<Task, "id" | "createdAt">> & { title: string };

export interface PlannerActions {
  addTask: (t: NewTask) => string;
  updateTask: (id: string, patch: Partial<Task>) => void;
  /** Toggle completion for a specific occurrence date. */
  toggleTask: (id: string, iso: ISODate) => void;
  deleteTask: (id: string) => Restore;
  /** Move to a date (or null → Inbox) at an optional position. */
  moveTask: (id: string, date: ISODate | null, beforeId?: string) => void;
  addCategory: (c: Omit<Category, "id">) => string;
  updateCategory: (id: string, patch: Partial<Category>) => void;
  deleteCategory: (id: string) => Restore;
  saveWeeklyReset: (r: WeeklyReset) => void;
  addSpecialDate: (d: Omit<SpecialDate, "id">) => string;
  updateSpecialDate: (id: string, patch: Partial<SpecialDate>) => void;
  deleteSpecialDate: (id: string) => Restore;
}

export const createPlanner: Slice<PlannerActions> = (set, get) => ({
  addTask: (t) => {
    const id = uid("t");
    const task: Task = {
      date: null, done: false, recurrence: { type: "none" }, order: nextOrder(get().tasks),
      ...t, id, createdAt: new Date().toISOString(),
    };
    set((s) => ({ tasks: [...s.tasks, task], ...stamp() }));
    return id;
  },
  updateTask: (id, patch) => set((s) => ({ tasks: s.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)), ...stamp() })),
  toggleTask: (id, iso) =>
    set((s) => ({
      tasks: s.tasks.map((t) => {
        if (t.id !== id) return t;
        if (t.recurrence.type === "none") return { ...t, done: !t.done, doneAt: !t.done ? new Date().toISOString() : undefined };
        const dates = t.doneDates ?? [];
        return { ...t, doneDates: dates.includes(iso) ? dates.filter((d) => d !== iso) : [...dates, iso] };
      }),
      ...stamp(),
    })),
  deleteTask: (id) => trashFromList(get, set, "tasks", id),
  moveTask: (id, date, beforeId) =>
    set((s) => {
      const task = s.tasks.find((t) => t.id === id);
      if (!task) return {};
      const siblings = s.tasks.filter((t) => t.id !== id && t.date === date).sort((a, b) => a.order - b.order);
      const at = beforeId ? siblings.findIndex((t) => t.id === beforeId) : -1;
      const ordered = [...siblings];
      ordered.splice(at < 0 ? ordered.length : at, 0, { ...task, date });
      const orderOf = new Map(ordered.map((t, i) => [t.id, i]));
      return {
        tasks: s.tasks.map((t) => (t.id === id ? { ...t, date, order: orderOf.get(id)! } : orderOf.has(t.id) ? { ...t, order: orderOf.get(t.id)! } : t)),
        ...stamp(),
      };
    }),
  addCategory: (c) => {
    const id = uid("cat");
    set((s) => ({ categories: [...s.categories, { ...c, id }], ...stamp() }));
    return id;
  },
  updateCategory: (id, patch) => set((s) => ({ categories: s.categories.map((c) => (c.id === id ? { ...c, ...patch } : c)), ...stamp() })),
  deleteCategory: (id) => trashFromList(get, set, "categories", id),
  saveWeeklyReset: (r) => set((s) => ({ weeklyResets: { ...s.weeklyResets, [r.weekStart]: r }, ...stamp() })),
  addSpecialDate: (d) => {
    const id = uid("sd");
    set((s) => ({ specialDates: [...s.specialDates, { ...d, id }], ...stamp() }));
    return id;
  },
  updateSpecialDate: (id, patch) =>
    set((s) => ({ specialDates: s.specialDates.map((d) => (d.id === id ? { ...d, ...patch } : d)), ...stamp() })),
  deleteSpecialDate: (id) => trashFromList(get, set, "specialDates", id),
});
