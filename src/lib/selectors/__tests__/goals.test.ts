import { describe, expect, it } from "vitest";
import type { Goal } from "@/lib/types";
import { getStepsForMonth, goalProgress, isGoalComplete, overallGoalProgress } from "@/lib/selectors";

const goal = (id: string, steps: { done: boolean; month?: number }[]): Goal => ({
  id, title: id, why: "", color: "sage", order: 0, createdAt: "2027-01-01",
  steps: steps.map((s, i) => ({ id: `${id}-${i}`, text: `step ${i}`, ...s })),
});

describe("goal selectors", () => {
  const a = goal("a", [{ done: true, month: 0 }, { done: false, month: 3 }]);
  const b = goal("b", [{ done: false, month: 3 }, { done: false }]);

  it("computes progress per goal and overall", () => {
    expect(goalProgress(a)).toBe(0.5);
    expect(overallGoalProgress([a, b])).toBe(0.25);
    expect(overallGoalProgress([])).toBeNull();
    expect(isGoalComplete(goal("c", [{ done: true }]))).toBe(true);
  });

  it("collects steps pinned to a month across goals", () => {
    const april = getStepsForMonth([a, b], 3);
    expect(april.map((x) => x.goal.id)).toEqual(["a", "b"]);
    expect(getStepsForMonth([a, b], 11)).toEqual([]);
  });
});
