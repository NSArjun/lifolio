import { describe, expect, it } from "vitest";
import { DEFAULT_ENERGY, DEFAULT_MOOD } from "@/lib/presets/scales";
import { holidaysFor } from "@/lib/presets/holidays";
import { CHARMS } from "@/lib/presets/charms";
import {
  charmProgress, effectiveRegion, getCompletionRate, getPeriodStats, getLongestStreak, getWeekdayCompletion, getYearLabels,
  isWeekendISO, pixelFor, pixelInsights, type PixelInput,
} from "@/lib/selectors";
import { buildDemoData } from "@/lib/demo";
import { habit, task } from "@/test/factories";

const T = "2027-01-10"; // Sunday

describe("habit analytics", () => {
  it("finds the longest streak ever, not just the current one", () => {
    const logs = { h1: { "2027-01-01": 1, "2027-01-02": 1, "2027-01-03": 1, "2027-01-04": 1, "2027-01-06": 1, "2027-01-07": 1 } };
    expect(getLongestStreak(habit(), logs, T)).toBe(4);
  });

  it("rates completion over scheduled days and ignores an unfinished today", () => {
    const logs = { h1: { "2027-01-08": 1, "2027-01-09": 1 } };
    expect(getCompletionRate(habit(), logs, T, 3)).toBe(1);
    expect(getCompletionRate(habit(), logs, T, 4)).toBeCloseTo(2 / 3);
    expect(getCompletionRate(habit({ createdAt: "2027-02-01" }), logs, T, 7)).toBeNull();
  });

  it("totals check-ins and perfect days for a period", () => {
    const logs = { h1: { "2027-01-08": 1, "2027-01-09": 1, "2027-01-07": 1 }, h2: { "2027-01-09": 1 } };
    const p = getPeriodStats([habit(), habit({ id: "h2" })], logs, T, 3);
    expect(p).toMatchObject({ done: 3, due: 4, perfect: 1 });
    expect(p.rate).toBeCloseTo(0.75);
  });

  it("splits completion by weekday", () => {
    const logs = { h1: { "2027-01-04": 1 } }; // a Monday
    const byDay = getWeekdayCompletion([habit()], logs, T, 8);
    expect(byDay[1]).toBe(1);
    expect(byDay[2]).toBe(0);
  });
});

describe("year in pixels: tasks and single habits", () => {
  const base = (p: Partial<PixelInput> = {}): PixelInput => ({
    dayLogs: {}, moodScale: DEFAULT_MOOD, energyScale: DEFAULT_ENERGY, habits: [], habitLogs: {}, trackers: [], trackerEntries: {}, ...p,
  });

  it("counts one-off and recurring tasks done on a day", () => {
    const s = base({
      tasks: [
        task({ id: "a", done: true, doneAt: "2027-01-10T09:00:00" }),
        task({ id: "b", recurrence: { type: "daily" }, doneDates: ["2027-01-10", "2027-01-11"] }),
      ],
    });
    expect(pixelFor(s, { kind: "tasks" }, "2027-01-10")?.count).toBe(2);
    expect(pixelFor(s, { kind: "tasks" }, "2027-01-12")).toBeNull();
  });

  it("colours a habit's days in its own colour and totals them by month", () => {
    const s = base({ habits: [habit({ color: "coral" })], habitLogs: { h1: { "2027-01-05": 1, "2027-02-02": 1, "2027-02-03": 1 } } });
    expect(pixelFor(s, { kind: "habit", id: "h1" }, "2027-01-05")?.color).toBe("coral");
    const ins = pixelInsights(s, { kind: "habit", id: "h1" }, 2027, "2027-03-01");
    expect(ins.mode).toBe("total");
    expect(ins.months[0].value).toBe(1);
    expect(ins.months[1].value).toBe(2);
  });
});

describe("Indian calendar", () => {
  it("has the 17 DoPT gazetted holidays for 2027", () => {
    const list = holidaysFor("in", 2027);
    expect(list.filter((h) => h.kind === "public")).toHaveLength(17);
    expect(list.filter((h) => h.kind === "festival")).toHaveLength(10);
    expect(list.find((h) => h.label === "Diwali")?.date).toBe("2027-10-29");
    expect(list.find((h) => h.label === "Holi")?.date).toBe("2027-03-23");
  });

  it("uses India's list whenever the Indian style is on", () => {
    expect(effectiveRegion({ calendarStyle: "indian", holidayRegion: "us" })).toBe("in");
    expect(effectiveRegion({ calendarStyle: "standard", holidayRegion: "us" })).toBe("us");
    expect(getYearLabels(2027, [], "in").filter((l) => l.kind === "holiday")).toHaveLength(17);
  });

  it("marks Saturdays and Sundays", () => {
    expect(isWeekendISO("2027-01-09")).toBe(true);
    expect(isWeekendISO("2027-01-10")).toBe(true);
    expect(isWeekendISO("2027-01-11")).toBe(false);
  });
});

describe("charm box", () => {
  it("has twelve charms, four per tier, each with instructions", () => {
    expect(CHARMS).toHaveLength(12);
    for (const tier of ["medium", "hard", "egg"]) expect(CHARMS.filter((c) => c.tier === tier)).toHaveLength(4);
    expect(CHARMS.filter((c) => c.secret).every((c) => c.tier === "egg")).toBe(true);
    expect(CHARMS.every((c) => c.how.length > 10)).toBe(true);
  });

  it("reports progress for milestone charms only", () => {
    const d = buildDemoData("2027-03-15");
    const p = charmProgress("palette", d, "2027-03-15");
    expect(p?.target).toBe(100);
    expect(p!.current).toBeGreaterThan(0);
    expect(charmProgress("bee", d, "2027-03-15")).toBeNull();
  });
});
