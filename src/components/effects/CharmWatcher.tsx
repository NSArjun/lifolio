"use client";
import { useEffect } from "react";
import { useStore } from "@/store";
import { checkCharmUnlocks } from "@/lib/selectors";
import { todayISO } from "@/lib/date";
import { unlockWithToast } from "@/lib/eggs";
import { useUI } from "@/store/ui";

/** Watches progress and drops milestone charms into the box as they're earned. */
export function CharmWatcher() {
  useEffect(() => {
    let t: ReturnType<typeof setTimeout> | undefined;
    const run = () => {
      clearTimeout(t);
      t = setTimeout(() => {
        const s = useStore.getState();
        if (!s.profile.onboarded) return;
        const earned = checkCharmUnlocks(s, todayISO());
        if (earned.length === 1) unlockWithToast(earned[0]);
        else if (earned.length > 1) {
          earned.forEach((id) => s.unlockCharm(id));
          useUI.getState().toast({ message: <>{earned.length} new charms in your <b>Charm Box</b></>, kind: "charm", charm: earned[0] });
          useUI.getState().dropCharm();
        }
      }, 700);
    };
    run();
    const unsub = useStore.subscribe((s, prev) => { if (s.updatedAt !== prev.updatedAt) run(); });
    return () => { unsub(); clearTimeout(t); };
  }, []);
  return null;
}
