import type { Habit, ISODate } from "@/lib/types";
import { uid } from "@/lib/id";
import { habitGoal } from "@/lib/selectors/habits";
import { todayISO } from "@/lib/date";
import { nextOrder, stamp, type Restore, type Slice } from "../types";
import { moveToTrash } from "../trash";

export type NewHabit = Omit<Habit, "id" | "order" | "createdAt" | "archived"> & Partial<Pick<Habit, "createdAt">>;

export interface HabitActions {
  addHabit: (h: NewHabit) => string;
  updateHabit: (id: string, patch: Partial<Habit>) => void;
  deleteHabit: (id: string) => Restore;
  setHabitValue: (id: string, iso: ISODate, value: number) => void;
  /** Yes/no habits flip; count habits jump between 0 and their goal. */
  toggleHabit: (id: string, iso: ISODate) => void;
  reorderHabits: (ids: string[]) => void;
}

export const createHabits: Slice<HabitActions> = (set, get) => ({
  addHabit: (h) => {
    const id = uid("h");
    set((s) => ({
      habits: [...s.habits, { createdAt: todayISO(), ...h, id, archived: false, order: nextOrder(s.habits) }],
      ...stamp(),
    }));
    return id;
  },
  updateHabit: (id, patch) => set((s) => ({ habits: s.habits.map((h) => (h.id === id ? { ...h, ...patch } : h)), ...stamp() })),
  deleteHabit: (id) => {
    const s = get();
    const index = s.habits.findIndex((h) => h.id === id);
    if (index < 0) return () => {};
    const { [id]: log, ...rest } = s.habitLogs;
    return moveToTrash(get, set, "habit", index, s.habits[index], { habits: s.habits.filter((h) => h.id !== id), habitLogs: rest }, log);
  },
  setHabitValue: (id, iso, value) =>
    set((s) => {
      const log = { ...(s.habitLogs[id] ?? {}) };
      if (value <= 0) delete log[iso];
      else log[iso] = value;
      return { habitLogs: { ...s.habitLogs, [id]: log }, ...stamp() };
    }),
  toggleHabit: (id, iso) => {
    const h = get().habits.find((x) => x.id === id);
    if (!h) return;
    const goal = habitGoal(h);
    const cur = get().habitLogs[id]?.[iso] ?? 0;
    get().setHabitValue(id, iso, cur >= goal ? 0 : goal);
  },
  reorderHabits: (ids) =>
    set((s) => ({ habits: s.habits.map((h) => ({ ...h, order: ids.indexOf(h.id) < 0 ? h.order : ids.indexOf(h.id) })), ...stamp() })),
});
