import { countCompletedTasks, getActivityLevel, getComingUp, getDayProgress, getInbox, getTasksForDate, isTaskDone, occursOn } from "@/lib/selectors";
import { habit, task } from "@/test/factories";

describe("task recurrence", () => {
  it("handles each recurrence type", () => {
    expect(occursOn(task(), "2027-01-10")).toBe(true);
    expect(occursOn(task(), "2027-01-11")).toBe(false);
    expect(occursOn(task({ recurrence: { type: "daily" } }), "2027-02-01")).toBe(true);
    expect(occursOn(task({ recurrence: { type: "daily" } }), "2027-01-09")).toBe(false);
    expect(occursOn(task({ recurrence: { type: "weekly" } }), "2027-01-17")).toBe(true);
    expect(occursOn(task({ recurrence: { type: "weekly" } }), "2027-01-16")).toBe(false);
    expect(occursOn(task({ recurrence: { type: "days", days: [1, 3] } }), "2027-01-11")).toBe(true); // Mon
    expect(occursOn(task({ recurrence: { type: "interval", every: 3 } }), "2027-01-13")).toBe(true);
    expect(occursOn(task({ recurrence: { type: "interval", every: 3 } }), "2027-01-14")).toBe(false);
    expect(occursOn(task({ date: null }), "2027-01-10")).toBe(false);
  });

  it("tracks completion per occurrence for recurring tasks", () => {
    const t = task({ recurrence: { type: "daily" }, doneDates: ["2027-01-11"] });
    expect(isTaskDone(t, "2027-01-11")).toBe(true);
    expect(isTaskDone(t, "2027-01-12")).toBe(false);
    expect(countCompletedTasks([t, task({ id: "x", done: true })])).toBe(2);
  });

  it("sorts timed before untimed and lists the inbox", () => {
    const list = [task({ id: "a" }), task({ id: "b", time: "09:00" }), task({ id: "c", date: null })];
    expect(getTasksForDate(list, "2027-01-10").map((t) => t.id)).toEqual(["b", "a"]);
    expect(getInbox(list).map((t) => t.id)).toEqual(["c"]);
  });

  it("finds upcoming undone items", () => {
    const list = [task({ id: "a", date: "2027-01-12" }), task({ id: "b", date: "2027-01-11", done: true }), task({ id: "c", date: "2027-01-20" })];
    expect(getComingUp(list, "2027-01-10").map((x) => x.task.id)).toEqual(["a", "c"]);
  });
});

describe("day progress & activity", () => {
  it("combines tasks and due habits", () => {
    const tasks = [task({ done: true }), task({ id: "t2" })];
    const habits = [habit()];
    const p = getDayProgress(tasks, habits, { h1: { "2027-01-10": 1 } }, "2027-01-10");
    expect(p).toMatchObject({ done: 2, total: 3, tasksDone: 1, habitsDone: 1 });
    expect(p.pct).toBeCloseTo(2 / 3);
  });

  it("returns 0% for an empty day", () => {
    expect(getDayProgress([], [], {}, "2027-01-10").pct).toBe(0);
  });

  it("maps activity count to 5 levels", () => {
    const empty = { tasks: [], habits: [], habitLogs: {}, trackerEntries: {}, dayLogs: {}, journal: {} };
    expect(getActivityLevel(empty, "2027-01-10")).toBe(0);
    const busy = { ...empty, dayLogs: { "2027-01-10": { mood: 3, energy: 2, note: "hi" } }, trackerEntries: { a: { "2027-01-10": 3 }, b: { "2027-01-10": 2 } } };
    expect(getActivityLevel(busy, "2027-01-10")).toBe(2);
    const full = { ...busy, journal: { "2027-01-10": { date: "2027-01-10", content: null, text: "hello", scrapbook: [], createdAt: "", updatedAt: "" } }, trackerEntries: Object.fromEntries(Array.from({ length: 8 }, (_, i) => [`t${i}`, { "2027-01-10": 1 }])) };
    expect(getActivityLevel(full, "2027-01-10")).toBe(4);
  });
});
