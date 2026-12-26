import { addDaysISO, dayOfYear, formatTime, fromISO, orderedWeekdays, relativeLabel, toISO, weekOf, yearProgress } from "@/lib/date";

describe("date utils", () => {
  it("round-trips ISO dates in local time", () => {
    expect(toISO(fromISO("2027-03-14"))).toBe("2027-03-14");
    expect(addDaysISO("2027-02-28", 1)).toBe("2027-03-01");
    expect(addDaysISO("2027-01-01", -1)).toBe("2026-12-31");
  });

  it("builds weeks from a configurable start day", () => {
    // 2027-01-06 is a Wednesday.
    expect(weekOf("2027-01-06", 1)[0]).toBe("2027-01-04");
    expect(weekOf("2027-01-06", 0)[0]).toBe("2027-01-03");
    expect(weekOf("2027-01-06", 6)[0]).toBe("2027-01-02");
    expect(orderedWeekdays(1)).toEqual([1, 2, 3, 4, 5, 6, 0]);
  });

  it("formats times for 12h and 24h", () => {
    expect(formatTime("09:30", "12h")).toBe("9:30am");
    expect(formatTime("12:00", "12h")).toBe("12pm");
    expect(formatTime("00:05", "12h")).toBe("12:05am");
    expect(formatTime("18:00", "24h")).toBe("18:00");
  });

  it("computes day of year and year progress", () => {
    expect(dayOfYear("2027-01-23")).toEqual({ day: 23, total: 365 });
    expect(yearProgress("2026-12-27", 2027)).toBe(0);
    expect(yearProgress("2028-01-01", 2027)).toBe(1);
    expect(yearProgress("2027-12-31", 2027)).toBe(1);
  });

  it("labels relative dates", () => {
    expect(relativeLabel("2027-01-10", "2027-01-10")).toBe("Today");
    expect(relativeLabel("2027-01-11", "2027-01-10")).toBe("Tomorrow");
  });
});
