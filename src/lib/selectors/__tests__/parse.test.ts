import { parseQuick } from "@/lib/parse";

const BASE = "2027-01-06"; // Wednesday

describe("parseQuick", () => {
  it("parses the canonical example", () => {
    expect(parseQuick("gym tomorrow 7am", BASE)).toEqual({ title: "gym", date: "2027-01-07", time: "07:00" });
  });

  it("handles weekdays, times and durations", () => {
    expect(parseQuick("call mum fri at 6:30pm for 20m", BASE)).toEqual({ title: "call mum", date: "2027-01-08", time: "18:30", duration: 20 });
    expect(parseQuick("team sync next monday 10:15", BASE)).toMatchObject({ title: "team sync", date: "2027-01-18", time: "10:15" });
    expect(parseQuick("lunch wed noon", BASE)).toMatchObject({ date: "2027-01-13", time: "12:00" });
  });

  it("handles month dates, relative days and the inbox", () => {
    expect(parseQuick("dentist jan 14 9am", BASE)).toMatchObject({ title: "dentist", date: "2027-01-14", time: "09:00" });
    expect(parseQuick("renew passport jan 2", BASE).date).toBe("2028-01-02");
    expect(parseQuick("read in 3 days", BASE).date).toBe("2027-01-09");
    expect(parseQuick("plan trip someday", BASE)).toEqual({ title: "plan trip", date: null });
  });

  it("leaves plain text alone", () => {
    expect(parseQuick("buy oat milk", BASE)).toEqual({ title: "buy oat milk" });
    expect(parseQuick("Monday blues playlist", BASE).title).toBe("blues playlist");
  });
});
