import type { ISODate, Task } from "@/lib/types";
import { addDaysISO, weekdayOf } from "@/lib/date";
import type { rng } from "./rng";

type R = ReturnType<typeof rng>;

const TIMED: [string, string, number, string][] = [
  ["Standup", "09:30", 15, "cat-work"],
  ["Gym", "07:00", 60, "cat-health"],
  ["Lunch with Priya", "12:30", 60, "cat-people"],
  ["Design review", "14:00", 45, "cat-work"],
  ["Dentist", "16:00", 30, "cat-health"],
  ["Pottery class", "18:30", 90, "cat-me"],
  ["Call the landlord", "11:00", 15, "cat-home"],
  ["1:1 with manager", "15:00", 30, "cat-work"],
];
const UNTIMED: [string, string][] = [
  ["Buy oat milk", "cat-errand"], ["Water the plants", "cat-home"], ["Reply to Jo's email", "cat-work"],
  ["Book flights for May", "cat-me"], ["Fold laundry", "cat-home"], ["Renew library books", "cat-errand"],
  ["Send birthday card", "cat-people"], ["Sketch logo ideas", "cat-me"], ["Pay electricity bill", "cat-home"],
  ["Prep slides for Thursday", "cat-work"], ["Pick up dry cleaning", "cat-errand"], ["Stretch 10 min", "cat-health"],
];

export function demoTasks(today: ISODate, r: R): Task[] {
  const out: Task[] = [];
  let n = 0;
  const push = (t: Omit<Task, "id" | "order" | "createdAt" | "recurrence" | "done"> & Partial<Task>) =>
    out.push({ done: false, recurrence: { type: "none" }, ...t, id: `demo-t${n}`, order: n++, createdAt: new Date().toISOString() });

  // A recurring weekday standup and a weekly yoga class.
  push({ title: "Standup", date: addDaysISO(today, -60), time: "09:30", duration: 15, categoryId: "cat-work", recurrence: { type: "days", days: [1, 2, 3, 4, 5] }, doneDates: [] });
  push({ title: "Sunday long run", date: addDaysISO(today, -63), time: "08:00", duration: 60, categoryId: "cat-health", recurrence: { type: "days", days: [0] }, doneDates: [] });

  for (let i = -40; i <= 14; i++) {
    const d = addDaysISO(today, i);
    const past = i < 0;
    const count = r.int(1, 3);
    const used = new Set<string>();
    for (let k = 0; k < count; k++) {
      const [title, categoryId] = r.pick(UNTIMED);
      if (used.has(title)) continue;
      used.add(title);
      push({ title, date: d, categoryId, done: past ? r.chance(0.85) : i === 0 && k === 0 });
    }
    if (r.chance(0.55)) {
      const [title, time, duration, categoryId] = r.pick(TIMED.slice(1));
      push({ title, date: d, time, duration, categoryId, done: past ? r.chance(0.9) : false });
    }
  }
  // Mark past standups done most days.
  const standup = out[0];
  for (let i = 1; i <= 60; i++) {
    const d = addDaysISO(today, -i);
    const wd = weekdayOf(d);
    if (wd >= 1 && wd <= 5 && r.chance(0.9)) standup.doneDates!.push(d);
  }
  // A full day for today.
  push({ title: "Morning pages", date: today, time: "07:30", duration: 20, categoryId: "cat-me", done: true });
  push({ title: "Focus block: proposal", date: today, time: "10:00", duration: 90, categoryId: "cat-work" });
  push({ title: "Walk with Alex", date: today, time: "17:30", duration: 45, categoryId: "cat-people" });
  // Inbox.
  ["Find a pottery wheel to rent", "Research standing desks", "Plan a weekend away", "Learn to make sourdough"].forEach((title) =>
    push({ title, date: null }),
  );
  return out;
}
