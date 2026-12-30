import { allTargetsHit, formatTrackerValue, getQuoteOfDay, getQuotePool, getTrackerStats, isTargetHit, trackerNumeric, trackerProgress } from "@/lib/selectors";
import { BUILTIN_QUOTES } from "@/lib/presets/quotes";
import { tracker } from "@/test/factories";

describe("tracker engine", () => {
  it("reads numeric values for every type", () => {
    expect(trackerNumeric(tracker({ type: "boolean" }), true)).toBe(1);
    expect(trackerNumeric(tracker({ type: "time" }), "22:30")).toBe(1350);
    expect(trackerNumeric(tracker({ type: "tags" }), ["Run", "Yoga"])).toBe(2);
    expect(trackerNumeric(tracker({ type: "text" }), "hi")).toBeNull();
    expect(trackerNumeric(tracker(), undefined)).toBeNull();
  });

  it("respects target direction", () => {
    const screen = tracker({ type: "duration", target: 120, direction: "lower" });
    expect(isTargetHit(screen, 90)).toBe(true);
    expect(isTargetHit(screen, 150)).toBe(false);
    expect(trackerProgress(screen, 180)).toBeCloseTo(0.5);
    expect(trackerProgress(tracker(), 4)).toBe(0.5);
  });

  it("computes stats and monthly averages", () => {
    const t = tracker();
    const entries = { tr1: { "2027-01-30": 8, "2027-01-31": 4, "2027-02-01": 6 } };
    const s = getTrackerStats(t, entries, "2027-01-29", "2027-02-01");
    expect(s).toMatchObject({ count: 3, total: 18, average: 6, min: 4, max: 8, targetHitDays: 1 });
    expect(s.series).toHaveLength(4);
    expect(s.monthlyAverage).toEqual({ "2027-01": 6, "2027-02": 6 });
  });

  it("detects a day where all targets were hit", () => {
    const a = tracker({ id: "a" }), b = tracker({ id: "b", type: "boolean", target: undefined });
    expect(allTargetsHit([a, b], { a: { d: 8 }, b: { d: true } }, "2027-01-10")).toBe(false);
    expect(allTargetsHit([a, b], { a: { "2027-01-10": 8 }, b: { "2027-01-10": true } }, "2027-01-10")).toBe(true);
  });

  it("formats values", () => {
    expect(formatTrackerValue(tracker({ type: "duration" }), 135)).toBe("2h 15m");
    expect(formatTrackerValue(tracker({ type: "scale", min: 1, scaleLabels: ["a", "b", "c"] }), 2)).toBe("b");
    expect(formatTrackerValue(tracker({ type: "number", unit: "$" }), 12)).toBe("$12");
  });
});

describe("quote of the day", () => {
  it("ships 15 attributed quotes and is deterministic per date", () => {
    expect(BUILTIN_QUOTES).toHaveLength(15);
    expect(BUILTIN_QUOTES.every((q) => q.author && q.author !== "Lifolio")).toBe(true);
    const pool = getQuotePool(BUILTIN_QUOTES, ["classic"], []);
    expect(getQuoteOfDay(pool, "2027-03-01").quote).toEqual(getQuoteOfDay(pool, "2027-03-01").quote);
    const days = new Set(["2027-03-01", "2027-03-02", "2027-03-03", "2027-03-04"].map((d) => getQuoteOfDay(pool, d).index));
    expect(days.size).toBeGreaterThan(1);
  });

  it("falls back when favourites are empty", () => {
    expect(getQuotePool(BUILTIN_QUOTES, ["favorites"], []).length).toBe(BUILTIN_QUOTES.length);
    expect(getQuotePool(BUILTIN_QUOTES, ["favorites"], ["cl-1"]).map((q) => q.id)).toEqual(["cl-1"]);
  });
});
