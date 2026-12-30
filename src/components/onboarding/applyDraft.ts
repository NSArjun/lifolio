import { useStore } from "@/store";
import { todayISO } from "@/lib/date";
import type { OnboardingDraft } from "./draft";

/** Write a finished (or partly skipped) onboarding draft into the store. */
export function applyDraft(d: OnboardingDraft) {
  const s = useStore.getState();
  s.setProfile({ name: d.name.trim(), avatar: d.avatar, focusAreas: d.focusAreas, birthday: d.birthday, onboarded: true });
  s.setSettings({ weekStartsOn: d.weekStartsOn, calendarStyle: d.calendarStyle, palette: d.palette, animationLevel: d.animationLevel });
  const today = todayISO();
  for (const h of d.habits) {
    if (s.habits.some((x) => x.name === h.name)) continue;
    const { focus: _f, ...rest } = h;
    s.addHabit({ ...rest, createdAt: today });
  }
  for (const t of d.trackers) if (!useStore.getState().trackers.some((x) => x.name === t.name)) s.addTracker(t);
  for (const g of d.goals) if (!useStore.getState().goals.some((x) => x.title === g.title)) s.addGoal({ title: g.title, why: g.why, color: g.color, stepTexts: g.steps });
}
