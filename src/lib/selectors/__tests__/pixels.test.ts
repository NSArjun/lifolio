import { describe, expect, it } from "vitest";
import { DEFAULT_ENERGY, DEFAULT_MOOD } from "@/lib/presets/scales";
import { pixelFor, pixelStats, type PixelInput } from "@/lib/selectors";
import { tracker } from "@/test/factories";

const base = (p: Partial<PixelInput> = {}): PixelInput => ({
  dayLogs: {}, moodScale: DEFAULT_MOOD, energyScale: DEFAULT_ENERGY, habits: [], habitLogs: {}, trackers: [], trackerEntries: {}, ...p,
});

describe("year in pixels", () => {
  it("colours mood days with the level's colour and leaves blanks empty", () => {
    const s = base({ dayLogs: { "2027-03-01": { mood: 4 } } });
    expect(pixelFor(s, { kind: "mood" }, "2027-03-01")?.color).toBe(DEFAULT_MOOD.levels[4].color);
    expect(pixelFor(s, { kind: "mood" }, "2027-03-02")).toBeNull();
  });

  it("normalises numeric trackers and flips 'lower is better'", () => {
    const t = tracker({ id: "scr", type: "number", min: 0, max: 10, direction: "lower" });
    const s = base({ trackers: [t], trackerEntries: { scr: { "2027-01-01": 2 } } });
    expect(pixelFor(s, { kind: "tracker", id: "scr" }, "2027-01-01")?.level).toBeCloseTo(0.8);
  });

  it("counts logged days, the longest run, and the distribution", () => {
    const s = base({ dayLogs: { "2027-01-01": { mood: 2 }, "2027-01-02": { mood: 2 }, "2027-01-03": { mood: 3 }, "2027-01-05": { mood: 0 } } });
    const st = pixelStats(s, { kind: "mood" }, 2027, DEFAULT_MOOD.levels.length);
    expect(st.logged).toBe(4);
    expect(st.longestRun).toBe(3);
    expect(st.distribution).toEqual([1, 0, 2, 1, 0]);
  });
});
