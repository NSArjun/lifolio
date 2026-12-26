"use client";
import type { Habit } from "@/lib/types";
import { isHabitDone, isHabitDue } from "@/lib/selectors/habits";
import { minutesOf, todayISO } from "@/lib/date";
import type { HabitLogs } from "@/lib/types";

export async function requestReminderPermission(): Promise<boolean> {
  if (typeof Notification === "undefined") return false;
  if (Notification.permission === "granted") return true;
  if (Notification.permission === "denied") return false;
  return (await Notification.requestPermission()) === "granted";
}

/**
 * Schedule today's habit reminders as browser notifications (while the app is
 * open). Returns a cleanup function. Re-run whenever habits change.
 */
export function scheduleHabitReminders(habits: Habit[], getLogs: () => HabitLogs, now = new Date()): () => void {
  if (typeof Notification === "undefined" || Notification.permission !== "granted") return () => {};
  const today = todayISO(now);
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const timers = habits
    .filter((h) => h.reminderTime && isHabitDue(h, today) && minutesOf(h.reminderTime) > nowMin)
    .map((h) =>
      setTimeout(() => {
        if (isHabitDone(h, getLogs(), today)) return;
        new Notification(`Time for ${h.name}`, { body: "A gentle nudge from Lifolio.", icon: "/icons/icon-192.png", tag: `habit-${h.id}` });
      }, (minutesOf(h.reminderTime!) - nowMin) * 60_000 - now.getSeconds() * 1000),
    );
  return () => timers.forEach(clearTimeout);
}
