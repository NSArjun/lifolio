import { getBestStreak, getHabitCompletion, getLifetimeTotal, getStreak, isHabitDue } from "@/lib/selectors";
import { habit } from "@/test/factories";

const T = "2027-01-10"; // Sunday

describe("habit streaks", () => {
  it("counts consecutive completed days and tolerates an unfinished today", () => {
    const logs = { h1: { "2027-01-07": 1, "2027-01-08": 1, "2027-01-09": 1 } };
    expect(getStreak(habit(), logs, T)).toBe(3);
    expect(getStreak(habit(), { h1: { ...logs.h1, [T]: 1 } }, T)).toBe(4);
  });

  it("breaks on a missed scheduled day but keeps the lifetime total", () => {
    const logs = { h1: { "2027-01-05": 1, "2027-01-06": 1, "2027-01-08": 1, "2027-01-09": 1 } };
    expect(getStreak(habit(), logs, T)).toBe(2);
    expect(getLifetimeTotal(habit(), logs)).toBe(4);
  });

  it("skips unscheduled days", () => {
    const mwf = habit({ days: [1, 3, 5] });
    // Mon 4, Wed 6, Fri 8 done; Sat/Sun unscheduled.
    const logs = { h1: { "2027-01-04": 1, "2027-01-06": 1, "2027-01-08": 1 } };
    expect(getStreak(mwf, logs, T)).toBe(3);
    expect(isHabitDue(mwf, T)).toBe(false);
  });

  it("requires the full count for count habits", () => {
    const h = habit({ target: { type: "count", count: 20, unit: "pages" } });
    const logs = { h1: { "2027-01-09": 20, "2027-01-08": 5 } };
    expect(getStreak(h, logs, T)).toBe(1);
    expect(getLifetimeTotal(h, logs)).toBe(1);
  });

  it("does not count days before the habit existed", () => {
    const h = habit({ createdAt: "2027-01-09" });
    expect(isHabitDue(h, "2027-01-08")).toBe(false);
    expect(getStreak(h, { h1: { "2027-01-08": 1, "2027-01-09": 1 } }, T)).toBe(1);
  });

  it("finds the best streak and completion share", () => {
    const a = habit({ id: "a" }), b = habit({ id: "b" });
    const logs = { a: { "2027-01-09": 1 }, b: { "2027-01-08": 1, "2027-01-09": 1, [T]: 1 } };
    expect(getBestStreak([a, b], logs, T).habit?.id).toBe("b");
    expect(getHabitCompletion([a, b], logs, T)).toBe(0.5);
  });
});
