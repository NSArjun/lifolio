"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Capacitor } from "@capacitor/core";
import { useStore } from "@/store";
import { todayISO } from "@/lib/date";
import { buildWidgetSnapshot } from "@/lib/widgets/snapshot";
import { LifolioWidgets } from "@/lib/widgets/native";

declare global {
  interface Window { __lifolioNavigate?: (route: string) => void }
}

/**
 * Android app only: keeps the home-screen widgets in step with the store, and
 * opens the page a widget tap asked for.
 */
export function WidgetSync() {
  const router = useRouter();
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let last = "";
    const push = () => {
      const data = JSON.stringify(buildWidgetSnapshot(useStore.getState(), todayISO()));
      if (data === last) return;
      last = data;
      LifolioWidgets.update({ data }).catch(() => {});
    };
    const schedule = () => { clearTimeout(timer); timer = setTimeout(push, 800); };
    push();
    const unsub = useStore.subscribe(schedule);
    // Also refresh when the date rolls over or the app comes back to the front.
    const tick = setInterval(push, 60_000);
    const onVis = () => document.visibilityState === "visible" && push();
    document.addEventListener("visibilitychange", onVis);

    window.__lifolioNavigate = (route) => router.push(route);
    LifolioWidgets.getLaunchRoute().then(({ route }) => route && router.push(route)).catch(() => {});
    return () => { unsub(); clearTimeout(timer); clearInterval(tick); document.removeEventListener("visibilitychange", onVis); delete window.__lifolioNavigate; };
  }, [router]);
  return null;
}
