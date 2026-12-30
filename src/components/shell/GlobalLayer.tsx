"use client";
import { useEffect } from "react";
import { useUI } from "@/store/ui";
import { onKonamiKey } from "@/lib/eggs";
import { useStore } from "@/store";
import { scheduleHabitReminders } from "@/lib/reminders";
import { LeafConfetti } from "@/components/effects/LeafConfetti";
import { CharmWatcher } from "@/components/effects/CharmWatcher";
import { EggOverlays } from "@/components/effects/EggOverlays";
import { QuickAdd } from "@/components/quickadd/QuickAdd";
import { AppTour } from "@/components/tour/AppTour";
import { WidgetSync } from "@/components/effects/WidgetSync";

/** App-wide listeners and overlays (shortcuts, eggs, Quick Add, celebrations). */
export function GlobalLayer() {
  const openQuickAdd = useUI((s) => s.openQuickAdd);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        openQuickAdd();
        return;
      }
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag !== "INPUT" && tag !== "TEXTAREA" && !(e.target as HTMLElement)?.isContentEditable) onKonamiKey(e);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openQuickAdd]);

  const habits = useStore((s) => s.habits);
  useEffect(() => scheduleHabitReminders(habits, () => useStore.getState().habitLogs), [habits]);

  return (
    <>
      <LeafConfetti />
      <EggOverlays />
      <CharmWatcher />
      <QuickAdd />
      <AppTour />
      <WidgetSync />
    </>
  );
}
