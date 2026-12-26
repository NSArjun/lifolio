"use client";
import { useEffect } from "react";
import { useStore } from "@/store";
import { checkCharmUnlocks } from "@/lib/selectors";
import { todayISO } from "@/lib/date";
import { unlockWithToast } from "@/lib/eggs";

/** Watches progress and drops milestone charms into the box as they're earned. */
export function CharmWatcher() {
  useEffect(() => {
    let t: ReturnType<typeof setTimeout> | undefined;
    const run = () => {
      clearTimeout(t);
      t = setTimeout(() => {
        const s = useStore.getState();
        if (!s.profile.onboarded) return;
        checkCharmUnlocks(s, todayISO()).forEach((id, i) => setTimeout(() => unlockWithToast(id), i * 900));
      }, 700);
    };
    run();
    const unsub = useStore.subscribe((s, prev) => { if (s.updatedAt !== prev.updatedAt) run(); });
    return () => { unsub(); clearTimeout(t); };
  }, []);
  return null;
}
