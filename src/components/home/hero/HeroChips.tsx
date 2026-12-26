"use client";
import { useRouter } from "next/navigation";
import { CalendarDays, CheckSquare, Flame, Mountain, Smile, Sprout } from "lucide-react";
import type { ReactNode } from "react";
import type { ColorKey, ISODate } from "@/lib/types";
import { useStore } from "@/store";
import { dayOfYear } from "@/lib/date";
import { formatTrackerValue, getBestStreak, getDayProgress, overallGoalProgress } from "@/lib/selectors";
import { AppIcon } from "@/lib/icons";
import { ChipButton } from "@/components/ui/Chip";

const scrollTo = (id: string) => document.getElementById(`card-${id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });

/** Today-at-a-glance chips. The user picks which appear (Settings → Home). */
export function HeroChips({ date, today }: { date: ISODate; today: ISODate }) {
  const router = useRouter();
  const s = useStore();
  const chips = s.settings.heroChips;
  const p = getDayProgress(s.tasks, s.habits, s.habitLogs, date);
  const mood = s.dayLogs[date]?.mood;
  const level = mood !== undefined ? s.moodScale.levels[mood] : undefined;
  const best = getBestStreak(s.habits, s.habitLogs, today);
  const goals = overallGoalProgress(s.goals);
  const { day, total } = dayOfYear(date);
  const out: { key: string; color?: ColorKey; icon: ReactNode; label: string; onClick: () => void }[] = [];

  for (const id of chips) {
    if (id === "tasks") out.push({ key: id, color: "sky", icon: <CheckSquare size={14} />, label: `${p.tasksTotal - p.tasksDone} tasks left`, onClick: () => scrollTo("todos") });
    if (id === "habits" && p.habitsTotal) out.push({ key: id, color: "sage", icon: <Sprout size={14} />, label: `Habits ${p.habitsDone}/${p.habitsTotal}`, onClick: () => scrollTo("habits") });
    if (id === "trackers")
      for (const t of s.trackers.filter((x) => x.heroChip && !x.archived)) {
        const v = s.trackerEntries[t.id]?.[date];
        out.push({ key: t.id, color: t.color, icon: <AppIcon icon={t.icon} size={14} />, label: `${formatTrackerValue(t, v)}${t.target && t.type !== "duration" ? `/${t.target}` : ""}${t.unit && t.type === "number" ? ` ${t.unit}` : ""}`, onClick: () => scrollTo("trackers") });
      }
    if (id === "mood") out.push({ key: id, color: level?.color ?? "butter", icon: <Smile size={14} />, label: level ? `${level.emoji} ${level.label}` : "How are you?", onClick: () => scrollTo("mood") });
    if (id === "streak" && best.streak > 0) out.push({ key: id, color: "butter", icon: <Flame size={14} />, label: `${best.streak}-day streak 🔥`, onClick: () => router.push("/habits") });
    if (id === "goals" && goals !== null) out.push({ key: id, color: "bubblegum", icon: <Mountain size={14} />, label: `Goals ${Math.round(goals * 100)}%`, onClick: () => router.push("/goals") });
    if (id === "dayOfYear") out.push({ key: id, icon: <CalendarDays size={14} />, label: `Day ${day} of ${total}`, onClick: () => router.push("/year") });
  }

  return (
    <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1 pt-0.5" style={{ maskImage: "linear-gradient(90deg, #000 92%, transparent)" }}>
      {out.map((c) => (
        <ChipButton key={c.key} color={c.color} icon={c.icon} onClick={c.onClick} className="shrink-0 text-xs md:text-sm">{c.label}</ChipButton>
      ))}
    </div>
  );
}
