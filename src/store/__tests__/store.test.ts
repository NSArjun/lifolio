import { useStore } from "@/store";
import { migrate, SCHEMA_VERSION } from "@/store/migrations";
import { checkCharmUnlocks } from "@/lib/selectors";
import { buildDemoData } from "@/lib/demo";

const reset = () => useStore.getState().resetAll();

describe("store", () => {
  beforeEach(reset);

  it("adds, toggles and deletes tasks with undo", () => {
    const s = useStore.getState();
    const id = s.addTask({ title: "Gym", date: "2027-01-10", time: "07:00" });
    useStore.getState().toggleTask(id, "2027-01-10");
    expect(useStore.getState().tasks[0].done).toBe(true);
    const restore = useStore.getState().deleteTask(id);
    expect(useStore.getState().tasks).toHaveLength(0);
    restore();
    expect(useStore.getState().tasks[0].id).toBe(id);
  });

  it("moves tasks between days and the inbox", () => {
    const a = useStore.getState().addTask({ title: "A", date: null });
    const b = useStore.getState().addTask({ title: "B", date: "2027-01-10" });
    useStore.getState().moveTask(a, "2027-01-10", b);
    const tasks = useStore.getState().tasks.filter((t) => t.date === "2027-01-10").sort((x, y) => x.order - y.order);
    expect(tasks.map((t) => t.title)).toEqual(["A", "B"]);
  });

  it("toggles count habits between 0 and goal", () => {
    const id = useStore.getState().addHabit({ name: "Read", icon: "BookOpen", color: "butter", days: [0, 1, 2, 3, 4, 5, 6], target: { type: "count", count: 20, unit: "pages" } });
    useStore.getState().toggleHabit(id, "2027-01-10");
    expect(useStore.getState().habitLogs[id]["2027-01-10"]).toBe(20);
    useStore.getState().toggleHabit(id, "2027-01-10");
    expect(useStore.getState().habitLogs[id]["2027-01-10"]).toBeUndefined();
  });

  it("completes a goal when every step is done", () => {
    const id = useStore.getState().addGoal({ title: "10k", why: "", color: "sage", stepTexts: ["a"] });
    const step = useStore.getState().goals[0].steps[0].id;
    useStore.getState().toggleStep(id, step);
    expect(useStore.getState().goals[0].completedAt).toBeDefined();
  });

  it("migrates old persisted shapes and repairs layouts", () => {
    const old = { dayLogs: { "2027-01-01": { mood: "Good" } }, settings: { layout: [{ id: "date", size: "s", hidden: false }] } };
    const m = migrate(old, 0);
    expect(m.dayLogs["2027-01-01"].mood).toBe(3);
    expect(m.settings.layout.desktop).toHaveLength(12);
    expect(m.settings.layout.desktop[0]).toMatchObject({ id: "date", size: "s" });
    expect(m.eggs.completionCelebrated).toEqual([]);
    expect(SCHEMA_VERSION).toBeGreaterThan(0);
  });

  it("round-trips export → import", () => {
    useStore.getState().setProfile({ name: "Robin" });
    const json = JSON.parse(JSON.stringify({ version: SCHEMA_VERSION, state: useStore.getState() }));
    reset();
    expect(useStore.getState().importData(json)).toEqual({ ok: true });
    expect(useStore.getState().profile.name).toBe("Robin");
    expect(useStore.getState().importData({ nope: 1 }).ok).toBe(false);
  });
});

describe("recycle bin", () => {
  beforeEach(reset);

  it("keeps deleted items in the bin and restores them in place", () => {
    const a = useStore.getState().addTask({ title: "A", date: null });
    useStore.getState().addTask({ title: "B", date: null });
    useStore.getState().deleteTask(a);
    const [entry] = useStore.getState().trash;
    expect(entry).toMatchObject({ kind: "tasks", label: "A", index: 0 });
    expect(useStore.getState().restoreFromTrash(entry.id)).toBe("restored");
    expect(useStore.getState().tasks.map((t) => t.title)).toEqual(["A", "B"]);
    expect(useStore.getState().trash).toHaveLength(0);
  });

  it("restores a habit together with its logs", () => {
    const id = useStore.getState().addHabit({ name: "Read", icon: "BookOpen", color: "butter", days: [0, 1, 2, 3, 4, 5, 6], target: { type: "check" } });
    useStore.getState().toggleHabit(id, "2027-01-10");
    useStore.getState().deleteHabit(id);
    expect(useStore.getState().habitLogs[id]).toBeUndefined();
    useStore.getState().restoreFromTrash(useStore.getState().trash[0].id);
    expect(useStore.getState().habitLogs[id]["2027-01-10"]).toBeTruthy();
  });

  it("needs a step's goal back before the step", () => {
    const goal = useStore.getState().addGoal({ title: "10k", why: "", color: "sage", stepTexts: ["a", "b"] });
    const step = useStore.getState().goals[0].steps[0].id;
    useStore.getState().deleteStep(goal, step);
    useStore.getState().deleteGoal(goal);
    const stepEntry = useStore.getState().trash.find((t) => t.kind === "step")!;
    expect(useStore.getState().restoreFromTrash(stepEntry.id)).toBe("needs-goal");
    useStore.getState().restoreFromTrash(useStore.getState().trash.find((t) => t.kind === "goals")!.id);
    expect(useStore.getState().restoreFromTrash(stepEntry.id)).toBe("restored");
    expect(useStore.getState().goals[0].steps).toHaveLength(2);
  });

  it("drops entries older than 30 days on load", () => {
    const old = { id: "bin-old", kind: "tasks", label: "Old", deletedAt: new Date(Date.now() - 31 * 86_400_000).toISOString(), index: 0, item: { id: "t" } };
    const fresh = { ...old, id: "bin-new", deletedAt: new Date().toISOString() };
    const merged = migrate({ trash: [old, fresh] }, SCHEMA_VERSION);
    expect(merged.trash.map((t) => t.id)).toEqual(["bin-new"]);
  });
});

describe("charm unlocks", () => {
  it("unlocks milestone charms from demo data", () => {
    const d = buildDemoData("2027-03-15");
    const earned = checkCharmUnlocks(d, "2027-03-15");
    expect(earned).toContain("campfire");
    // Hard charms need far more than the demo's 80 days.
    expect(earned).not.toContain("palette");
    expect(earned).not.toContain("snail");
    expect(checkCharmUnlocks({ ...d, charms: { campfire: "x" } }, "2027-03-15")).not.toContain("campfire");
  });
});
