"use client";
import clsx from "clsx";
import { useStore } from "@/store";
import { HERO_CHIP_IDS, STAT_CHIP_IDS, type HeroChipId, type StatChipId } from "@/lib/types";
import { Field } from "@/components/ui/Controls";
import { formatHour } from "@/lib/date";
import { Section } from "./Section";

const HERO_LABEL: Record<HeroChipId, string> = { tasks: "Tasks left", habits: "Habits done", trackers: "Tracker chips", mood: "Today's mood", streak: "Best streak", goals: "Goals progress", dayOfYear: "Day of year" };
const STAT_LABEL: Record<StatChipId, string> = { tasks: "Tasks", habits: "Habits", trackers: "Tracker targets", mood: "Mood", streak: "Streak", focus: "Focus minutes" };

function Toggles<T extends string>({ all, value, labels, onChange }: { all: readonly T[]; value: T[]; labels: Record<T, string>; onChange: (v: T[]) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {all.map((id) => {
        const on = value.includes(id);
        return (
          <button key={id} type="button" aria-pressed={on} onClick={() => onChange(on ? value.filter((x) => x !== id) : all.filter((x) => x === id || value.includes(x)))} className={clsx("pill", on ? "bg-ink text-cream" : "bg-paper")}>
            {on ? "✓ " : ""}{labels[id]}
          </button>
        );
      })}
    </div>
  );
}

export function HomeSettings() {
  const s = useStore((x) => x.settings);
  const set = useStore((x) => x.setSettings);
  const hours = Array.from({ length: 25 }, (_, i) => i);
  return (
    <Section id="home" title="Home" description="Choose what the hero and the dashboard show. Rearrange cards with “Edit layout” on the Today page." deco={{ variant: "wave", color: "sky" }}>
      <div>
        <span className="label">Hero summary chips</span>
        <Toggles all={HERO_CHIP_IDS} value={s.heroChips} labels={HERO_LABEL} onChange={(v) => set({ heroChips: v })} />
        <p className="mt-1 text-xs text-muted">Which trackers appear as chips is set per tracker on the Trackers page.</p>
      </div>
      <div>
        <span className="label">“Today so far” mini stats (up to 3)</span>
        <Toggles all={STAT_CHIP_IDS} value={s.statChips} labels={STAT_LABEL} onChange={(v) => set({ statChips: v.slice(-3) })} />
      </div>
      <div className="flex flex-wrap gap-4">
        <Field label="Timeline starts">
          <select className="input w-28" value={s.timelineStart} onChange={(e) => set({ timelineStart: Math.min(Number(e.target.value), s.timelineEnd - 2) })}>
            {hours.slice(0, 23).map((h) => <option key={h} value={h}>{formatHour(h, s.timeFormat)}</option>)}
          </select>
        </Field>
        <Field label="Timeline ends">
          <select className="input w-28" value={s.timelineEnd} onChange={(e) => set({ timelineEnd: Math.max(Number(e.target.value), s.timelineStart + 2) })}>
            {hours.slice(2).map((h) => <option key={h} value={h}>{h === 24 ? "midnight" : formatHour(h, s.timeFormat)}</option>)}
          </select>
        </Field>
        <Field label="Your focus year">
          <input type="number" className="input w-28" min={2000} max={2100} value={s.focusYear} onChange={(e) => set({ focusYear: Number(e.target.value) || 2027 })} />
        </Field>
      </div>
    </Section>
  );
}
