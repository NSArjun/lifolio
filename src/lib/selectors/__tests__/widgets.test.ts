import { describe, expect, it } from "vitest";
import { buildDemoData } from "@/lib/demo";
import { buildWidgetSnapshot, sparkline } from "@/lib/widgets/snapshot";

describe("home-screen widget snapshot", () => {
  it("summarises today's habits, plans, stats, quote and journal", () => {
    const d = buildDemoData("2027-03-15");
    const w = buildWidgetSnapshot(d, "2027-03-15");
    expect(w.date).toBe("2027-03-15");
    expect(w.dateLabel).toBe("Monday, 15 Mar");
    expect(w.habits.total).toBe(w.habits.items.length);
    expect(w.habits.done).toBe(w.habits.items.filter((h) => h.done).length);
    expect(w.tasks.items.every((t, i, a) => i === 0 || Number(a[i - 1].done) <= Number(t.done))).toBe(true);
    expect(w.stats.week).toHaveLength(7);
    expect(w.quote.text.length).toBeGreaterThan(5);
    expect(JSON.parse(JSON.stringify(w))).toEqual(w);
  });

  it("draws a block sparkline", () => {
    expect(sparkline([0, 0.5, 1, null])).toBe("▁▅█·");
  });
});
