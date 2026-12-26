import type { Goal, GoalCategory, GoalStep, VisionItem } from "@/lib/types";
import { uid } from "@/lib/id";
import { nextOrder, removeWithRestore, stamp, type Restore, type Slice } from "../types";

export interface GoalActions {
  addGoal: (g: Pick<Goal, "title" | "why" | "color"> & Partial<Goal> & { stepTexts?: string[] }) => string;
  updateGoal: (id: string, patch: Partial<Goal>) => void;
  deleteGoal: (id: string) => Restore;
  addStep: (goalId: string, step: Omit<GoalStep, "id" | "done">) => void;
  updateStep: (goalId: string, stepId: string, patch: Partial<GoalStep>) => void;
  toggleStep: (goalId: string, stepId: string) => void;
  deleteStep: (goalId: string, stepId: string) => Restore;
  reorderSteps: (goalId: string, stepIds: string[]) => void;
  addGoalCategory: (c: Omit<GoalCategory, "id">) => string;
  updateGoalCategory: (id: string, patch: Partial<GoalCategory>) => void;
  deleteGoalCategory: (id: string) => Restore;
  addVisionItem: (v: Omit<VisionItem, "id" | "z">) => string;
  updateVisionItem: (id: string, patch: Partial<VisionItem>) => void;
  deleteVisionItem: (id: string) => Restore;
}

const completeIfDone = (g: Goal): Goal => {
  const done = g.steps.length > 0 && g.steps.every((s) => s.done);
  return { ...g, completedAt: done ? g.completedAt ?? new Date().toISOString() : undefined };
};

export const createGoals: Slice<GoalActions> = (set, get) => {
  const mapGoal = (id: string, fn: (g: Goal) => Goal) =>
    set((s) => ({ goals: s.goals.map((g) => (g.id === id ? completeIfDone(fn(g)) : g)), ...stamp() }));

  return {
    addGoal: ({ stepTexts = [], ...g }) => {
      const id = uid("g");
      const goal: Goal = {
        steps: stepTexts.map((text) => ({ id: uid("st"), text, done: false })),
        order: nextOrder(get().goals),
        createdAt: new Date().toISOString(),
        ...g,
        id,
      };
      set((s) => ({ goals: [...s.goals, goal], ...stamp() }));
      return id;
    },
    updateGoal: (id, patch) => mapGoal(id, (g) => ({ ...g, ...patch })),
    deleteGoal: (id) => removeWithRestore(get, set, "goals", id),
    addStep: (goalId, step) => mapGoal(goalId, (g) => ({ ...g, steps: [...g.steps, { ...step, id: uid("st"), done: false }] })),
    updateStep: (goalId, stepId, patch) =>
      mapGoal(goalId, (g) => ({ ...g, steps: g.steps.map((s) => (s.id === stepId ? { ...s, ...patch } : s)) })),
    toggleStep: (goalId, stepId) =>
      mapGoal(goalId, (g) => ({
        ...g,
        steps: g.steps.map((s) => (s.id === stepId ? { ...s, done: !s.done, doneAt: !s.done ? new Date().toISOString() : undefined } : s)),
      })),
    deleteStep: (goalId, stepId) => {
      const goal = get().goals.find((g) => g.id === goalId);
      const index = goal?.steps.findIndex((s) => s.id === stepId) ?? -1;
      if (!goal || index < 0) return () => {};
      const step = goal.steps[index];
      mapGoal(goalId, (g) => ({ ...g, steps: g.steps.filter((s) => s.id !== stepId) }));
      return () =>
        mapGoal(goalId, (g) => {
          const steps = [...g.steps];
          steps.splice(index, 0, step);
          return { ...g, steps };
        });
    },
    reorderSteps: (goalId, ids) =>
      mapGoal(goalId, (g) => ({ ...g, steps: ids.map((id) => g.steps.find((s) => s.id === id)!).filter(Boolean) })),
    addGoalCategory: (c) => {
      const id = uid("gc");
      set((s) => ({ goalCategories: [...s.goalCategories, { ...c, id }], ...stamp() }));
      return id;
    },
    updateGoalCategory: (id, patch) =>
      set((s) => ({ goalCategories: s.goalCategories.map((c) => (c.id === id ? { ...c, ...patch } : c)), ...stamp() })),
    deleteGoalCategory: (id) => removeWithRestore(get, set, "goalCategories", id),
    addVisionItem: (v) => {
      const id = uid("v");
      const z = get().vision.reduce((m, x) => Math.max(m, x.z), 0) + 1;
      set((s) => ({ vision: [...s.vision, { ...v, id, z }], ...stamp() }));
      return id;
    },
    updateVisionItem: (id, patch) => set((s) => ({ vision: s.vision.map((v) => (v.id === id ? { ...v, ...patch } : v)), ...stamp() })),
    deleteVisionItem: (id) => removeWithRestore(get, set, "vision", id),
  };
};
