"use client";
import clsx from "clsx";
import { Minus, Plus } from "lucide-react";
import { useStore } from "@/store";
import { COLOR_KEYS, type ColorKey, type MoodLevel } from "@/lib/types";
import { BG } from "@/lib/theme/colors";
import { Button } from "@/components/ui/Button";
import { uid } from "@/lib/id";
import { Section } from "./Section";

function ColorDots({ value, onChange }: { value: ColorKey; onChange: (c: ColorKey) => void }) {
  return (
    <div className="flex gap-1" role="radiogroup" aria-label="Level color">
      {COLOR_KEYS.map((c) => (
        <button key={c} type="button" role="radio" aria-checked={value === c} aria-label={c} onClick={() => onChange(c)} className={clsx("h-5 w-5 rounded-full border-2 border-line", BG[c], value === c && "ring-2 ring-line ring-offset-1 ring-offset-card")} />
      ))}
    </div>
  );
}

export function ScaleSettings() {
  const mood = useStore((s) => s.moodScale);
  const energy = useStore((s) => s.energyScale);
  const setMood = useStore((s) => s.setMoodScale);
  const setEnergy = useStore((s) => s.setEnergyScale);
  const levels = mood.levels;
  const patch = (i: number, p: Partial<MoodLevel>) => setMood({ levels: levels.map((l, j) => (j === i ? { ...l, ...p } : l)) });
  const span = energy.max - energy.min + 1;

  return (
    <Section id="scales" title="Mood & energy" description="Your words, your colours. Moods are ordered from hardest to brightest." deco={{ variant: "heart", color: "coral" }}>
      <div className="space-y-2">
        {levels.map((l, i) => (
          <div key={l.id} className="flex flex-wrap items-center gap-2 rounded-2xl border-2 border-line bg-paper p-2">
            <input aria-label="Emoji" className="input h-9 w-14 px-1 text-center text-lg" value={l.emoji} maxLength={4} onChange={(e) => patch(i, { emoji: e.target.value })} />
            <input aria-label="Label" className="input h-9 w-36" value={l.label} onChange={(e) => patch(i, { label: e.target.value })} />
            <ColorDots value={l.color} onChange={(c) => patch(i, { color: c })} />
          </div>
        ))}
        <div className="flex gap-2">
          <Button size="sm" icon={<Minus size={14} />} disabled={levels.length <= 3} onClick={() => setMood({ levels: levels.slice(0, -1) })}>Fewer levels</Button>
          <Button size="sm" icon={<Plus size={14} />} disabled={levels.length >= 7} onClick={() => setMood({ levels: [...levels, { id: uid("m"), label: "New", color: COLOR_KEYS[levels.length % 6], emoji: "✨" }] })}>More levels</Button>
          <span className="self-center text-xs text-muted">{levels.length} levels (3–7)</span>
        </div>
      </div>

      <div className="border-t-2 border-dashed border-line/30 pt-4">
        <span className="label">Energy range</span>
        <div className="mb-3 flex items-center gap-2">
          <input type="number" aria-label="Energy minimum" className="input h-9 w-20" value={energy.min} min={0} max={energy.max - 1} onChange={(e) => { const min = Math.min(Number(e.target.value), energy.max - 1); setEnergy({ ...energy, min, labels: resize(energy.labels, energy.max - min + 1) }); }} />
          <span>to</span>
          <input type="number" aria-label="Energy maximum" className="input h-9 w-20" value={energy.max} min={energy.min + 1} max={energy.min + 9} onChange={(e) => { const max = Math.max(Number(e.target.value), energy.min + 1); setEnergy({ ...energy, max: Math.min(max, energy.min + 9), labels: resize(energy.labels, Math.min(max, energy.min + 9) - energy.min + 1) }); }} />
        </div>
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: span }, (_, i) => (
            <label key={i} className="flex items-center gap-1 text-sm">
              <span className="font-bold">{energy.min + i}</span>
              <input aria-label={`Label for ${energy.min + i}`} className="input h-8 w-28 text-sm" value={energy.labels[i] ?? ""} onChange={(e) => setEnergy({ ...energy, labels: Array.from({ length: span }, (_, j) => (j === i ? e.target.value : energy.labels[j] ?? "")) })} />
            </label>
          ))}
        </div>
      </div>
    </Section>
  );
}

const resize = (labels: string[], n: number) => Array.from({ length: n }, (_, i) => labels[i] ?? "");
