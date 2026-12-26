"use client";
import { format } from "date-fns";
import { Check, LayoutDashboard, PanelRight } from "lucide-react";
import { useEffect, useState } from "react";
import { useStore } from "@/store";
import { useUI } from "@/store/ui";
import { useToday } from "@/lib/hooks/useNow";
import { fromISO } from "@/lib/date";
import { getDayProgress } from "@/lib/selectors";
import { Button } from "@/components/ui/Button";
import { Hero } from "./hero/Hero";
import { Dashboard } from "./Dashboard";
import { LayoutDrawer } from "./LayoutDrawer";

export function HomeView() {
  const today = useToday();
  const selected = useUI((s) => s.selectedDate) ?? today;
  const editing = useUI((s) => s.editLayout);
  const setEditing = useUI((s) => s.setEditLayout);
  const [drawer, setDrawer] = useState(false);
  useCompletionMoment(today);
  useEffect(() => () => setEditing(false), [setEditing]);

  return (
    <>
      <Hero date={selected} />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-extrabold">
          {selected === today ? "Your day" : format(fromISO(selected), "EEEE, MMM d")}
        </h1>
        <div className="no-print flex gap-2">
          {editing && <Button size="sm" icon={<PanelRight size={14} />} onClick={() => setDrawer(true)}>Cards</Button>}
          <Button size="sm" variant={editing ? "mint" : "paper"} icon={editing ? <Check size={14} /> : <LayoutDashboard size={14} />} onClick={() => setEditing(!editing)}>
            {editing ? "Done" : "Edit layout"}
          </Button>
        </div>
      </div>
      <Dashboard date={selected} today={today} />
      <LayoutDrawer open={drawer} onClose={() => setDrawer(false)} />
    </>
  );
}

/** Reaching 100% of today plays the bloom + leaf confetti once per day. */
function useCompletionMoment(today: string) {
  const pct = useStore((s) => getDayProgress(s.tasks, s.habits, s.habitLogs, today).pct);
  const total = useStore((s) => getDayProgress(s.tasks, s.habits, s.habitLogs, today).total);
  useEffect(() => {
    if (pct < 1 || total === 0) return;
    const s = useStore.getState();
    if (s.eggs.completionCelebrated.includes(today)) return;
    s.setEggs({ completionCelebrated: [...s.eggs.completionCelebrated.slice(-30), today] });
    useUI.getState().fireConfetti();
  }, [pct, total, today]);
}
