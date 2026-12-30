"use client";
import clsx from "clsx";
import { BarChart3, ListChecks, Plus, Quote, Flame } from "lucide-react";
import { useEffect, useState } from "react";
import { useUI } from "@/store/ui";
import { BG } from "@/lib/theme/colors";
import type { ColorKey } from "@/lib/types";
import { Button } from "@/components/ui/Button";
import { Section } from "./Section";
import type { WidgetKind } from "@/lib/widgets/native";

const WIDGETS: { kind: WidgetKind; name: string; line: string; icon: typeof Flame; color: ColorKey }[] = [
  { kind: "habits", name: "Habits", line: "Today's habits, ticks and streaks", icon: Flame, color: "sage" },
  { kind: "tasks", name: "Today", line: "Today's plans, unfinished first", icon: ListChecks, color: "sky" },
  { kind: "stats", name: "Progress", line: "30-day completion, your week, today", icon: BarChart3, color: "butter" },
  { kind: "quote", name: "Quote & journal", line: "Quote of the day, write today's page", icon: Quote, color: "bubblegum" },
];

/** The four Android home-screen widgets, with one-tap placing in the app. */
export function WidgetSettings() {
  const toast = useUI((s) => s.toast);
  const [native, setNative] = useState(false);
  useEffect(() => { import("@capacitor/core").then(({ Capacitor }) => setNative(Capacitor.isNativePlatform())); }, []);
  const pin = async (kind: WidgetKind) => {
    const { LifolioWidgets } = await import("@/lib/widgets/native");
    const r = await LifolioWidgets.pin({ kind }).catch(() => ({ requested: false }));
    if (!r.requested) toast({ message: "Long-press your home screen, tap Widgets, then find Lifolio." });
  };
  return (
    <Section id="widgets" title="Home-screen widgets" description={native ? "Put your day on your phone's home screen. They update as you use Lifolio." : "Four widgets come with the Android app: long-press the home screen, tap Widgets, then find Lifolio."} deco={{ variant: "blob", color: "mint" }}>
      <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {WIDGETS.map((w) => (
          <li key={w.kind} className="flex items-center gap-3 rounded-2xl border-2 border-line bg-paper p-3">
            <span className={clsx("grid h-10 w-10 shrink-0 place-items-center rounded-xl border-2 border-line on-pastel", BG[w.color])}><w.icon size={18} /></span>
            <span className="min-w-0 flex-1">
              <span className="block font-bold">{w.name}</span>
              <span className="block truncate text-xs text-muted">{w.line}</span>
            </span>
            {native && <Button size="sm" variant="mint" icon={<Plus size={14} />} onClick={() => pin(w.kind)}>Add</Button>}
          </li>
        ))}
      </ul>
    </Section>
  );
}
