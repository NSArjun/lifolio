import type { Goal } from "@/lib/types";

export function goalProgress(g: Goal): number {
  if (!g.steps.length) return g.completedAt ? 1 : 0;
  return g.steps.filter((s) => s.done).length / g.steps.length;
}

/** Mean progress across goals, 0–1 (null if no goals). */
export function overallGoalProgress(goals: Goal[]): number | null {
  if (!goals.length) return null;
  return goals.reduce((a, g) => a + goalProgress(g), 0) / goals.length;
}

export const isGoalComplete = (g: Goal) => g.steps.length > 0 && g.steps.every((s) => s.done);

/** Every goal step pinned to `month` (0–11), with its goal. */
export function getStepsForMonth(goals: Goal[], month: number) {
  return goals.flatMap((g) => g.steps.filter((s) => s.month === month).map((step) => ({ goal: g, step })));
}
