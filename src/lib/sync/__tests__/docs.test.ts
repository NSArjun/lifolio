import { describe, expect, it } from "vitest";
import { initialData, type DataState } from "@/store/defaults";
import { applyDocs, diffState, docsOf, imageKeysOf } from "../docs";
import type { Task } from "@/lib/types";

const task = (id: string, title = id, order = 0): Task =>
  ({ id, title, date: null, done: false, recurrence: { type: "none" }, order, createdAt: "2027-01-01T00:00:00.000Z" }) as Task;

const withTasks = (s: DataState, tasks: Task[]): DataState => ({ ...s, tasks });

describe("diffState", () => {
  it("finds nothing when nothing changed", () => {
    const s = initialData();
    expect(diffState(s, { ...s })).toEqual([]);
  });

  it("emits only the edited item, plus the order doc when the list changes shape", () => {
    const a = withTasks(initialData(), [task("t1"), task("t2")]);
    const b = withTasks(a, [a.tasks[0], { ...a.tasks[1], title: "renamed" }]);
    expect(diffState(a, b)).toEqual([{ id: "tasks/t2", data: b.tasks[1] }]);

    const c = withTasks(a, [a.tasks[0], a.tasks[1], task("t3")]);
    expect(diffState(a, c).map((d) => d.id)).toEqual(["tasks/t3", "_order/tasks"]);
  });

  it("marks deleted items and dates with null", () => {
    const a = { ...withTasks(initialData(), [task("t1")]), journal: { "2027-01-04": { text: "hi" } } } as unknown as DataState;
    const b = { ...a, tasks: [], journal: {} } as DataState;
    expect(diffState(a, b)).toEqual([
      { id: "tasks/t1", data: null },
      { id: "_order/tasks", data: [] },
      { id: "journal/2027-01-04", data: null },
    ]);
  });

  it("tracks habit logs per habit and day", () => {
    const a = { ...initialData(), habitLogs: { h1: { "2027-01-01": 1 } } };
    const b = { ...a, habitLogs: { h1: { "2027-01-01": 1, "2027-01-02": 1 } } };
    expect(diffState(a, b)).toEqual([{ id: "habitLogs/h1/2027-01-02", data: 1 }]);
  });

  it("sees settings changes", () => {
    const a = initialData();
    const b = { ...a, settings: { ...a.settings, theme: "dark" as const } };
    expect(diffState(a, b)).toEqual([{ id: "settings", data: b.settings }]);
  });
});

describe("applyDocs", () => {
  it("round-trips a whole state through its docs", () => {
    const src = {
      ...withTasks(initialData(), [task("t1", "a", 0), task("t2", "b", 1)]),
      habitLogs: { h1: { "2027-01-01": 1 } },
      journal: { "2027-01-04": { text: "hi" } },
      profile: { ...initialData().profile, name: "Sam", onboarded: true },
    } as unknown as DataState;
    const out = { ...initialData(), ...applyDocs(initialData(), docsOf(src)) };
    expect(out.tasks).toEqual(src.tasks);
    expect(out.habitLogs).toEqual(src.habitLogs);
    expect(out.journal).toEqual(src.journal);
    expect(out.profile.name).toBe("Sam");
  });

  it("applies another device's edits from a diff", () => {
    const a = withTasks(initialData(), [task("t1"), task("t2")]);
    const b = withTasks(a, [task("t2"), { ...a.tasks[0], done: true }, task("t3")]);
    const out = { ...a, ...applyDocs(a, diffState(a, b)) };
    expect(out.tasks.map((t) => t.id)).toEqual(["t2", "t1", "t3"]);
    expect(out.tasks[1].done).toBe(true);
  });

  it("removes deleted things and keeps untouched references", () => {
    const a = { ...withTasks(initialData(), [task("t1"), task("t2")]), habitLogs: { h1: { d1: 1, d2: 1 }, h2: { d1: 1 } } } as unknown as DataState;
    const patch = applyDocs(a, [{ id: "tasks/t1", data: null }, { id: "habitLogs/h1/d2", data: null }, { id: "habitLogs/h2/d1", data: null }])!;
    expect(patch.tasks).toEqual([a.tasks[1]]);
    expect(patch.tasks![0]).toBe(a.tasks[1]);
    expect(patch.habitLogs).toEqual({ h1: { d1: 1 } });
  });

  it("returns null when the docs match what is already here", () => {
    const a = withTasks(initialData(), [task("t1")]);
    expect(applyDocs(a, docsOf(a))).toBeNull();
  });

  it("ignores unknown docs", () => {
    expect(applyDocs(initialData(), [{ id: "nope", data: 1 }, { id: "other/x", data: 1 }])).toBeNull();
  });
});

describe("imageKeysOf", () => {
  it("collects avatar, scrapbook and vision photos", () => {
    const s = {
      ...initialData(),
      profile: { ...initialData().profile, avatar: { kind: "upload", imageKey: "a" } },
      journal: { d: { scrapbook: [{ imageKey: "b" }, {}] } },
      vision: [{ id: "v", imageKey: "c" }],
    } as unknown as DataState;
    expect(imageKeysOf(s).sort()).toEqual(["a", "b", "c"]);
  });
});
