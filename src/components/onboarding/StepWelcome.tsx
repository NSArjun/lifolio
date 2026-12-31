"use client";
import clsx from "clsx";
import { BookHeart, Flame, Gauge, Gem, ListChecks, Lock } from "lucide-react";
import { BG } from "@/lib/theme/colors";
import type { ColorKey } from "@/lib/types";
import { syncEnabled } from "@/lib/sync/config";

const FEATURES: { icon: typeof Flame; color: ColorKey; title: string; line: string }[] = [
  { icon: ListChecks, color: "sky", title: "Plan your days", line: "Week, month and day views, with a gentle weekly reset." },
  { icon: Flame, color: "sage", title: "Grow habits", line: "Streaks that forgive days off, plus clear insights." },
  { icon: Gauge, color: "mint", title: "Track anything", line: "Water, sleep, steps, mood: your trackers, your way." },
  { icon: BookHeart, color: "bubblegum", title: "Journal", line: "A page a day with stickers, photos and doodles." },
  { icon: Gem, color: "coral", title: "Collect charms", line: "Keepsakes for milestones, and a few hidden surprises." },
  { icon: Lock, color: "butter", title: "Private by design", line: syncEnabled ? "Only you can see your entries. They sync privately to your account." : "Everything stays on this device. No account needed." },
];

export function StepWelcome() {
  return (
    <div>
      <ul className="grid gap-3 sm:grid-cols-2">
        {FEATURES.map((f) => (
          <li key={f.title} className="flex items-start gap-3 rounded-2xl border-2 border-line bg-paper p-3">
            <span className={clsx("grid h-10 w-10 shrink-0 place-items-center rounded-xl border-2 border-line on-pastel", BG[f.color])}><f.icon size={19} /></span>
            <span>
              <span className="block font-display text-lg font-extrabold leading-tight">{f.title}</span>
              <span className="text-sm text-muted">{f.line}</span>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-5 text-hand text-xl">Setup takes about a minute, and everything can be changed later.</p>
    </div>
  );
}
