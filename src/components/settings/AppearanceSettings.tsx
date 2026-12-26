"use client";
import clsx from "clsx";
import { useStore } from "@/store";
import { Segmented, Switch } from "@/components/ui/Controls";
import { PALETTES } from "@/lib/theme/palettes";
import { COLOR_KEYS, type AnimationLevel, type FontSize, type ThemeMode } from "@/lib/types";
import { Section } from "./Section";

export function AppearanceSettings() {
  const s = useStore((x) => x.settings);
  const set = useStore((x) => x.setSettings);
  return (
    <Section id="appearance" title="Look & feel" description="Palettes, dark mode, type size and how much things move." deco={{ variant: "starburst", color: "butter" }}>
      <div className="flex flex-wrap gap-6">
        <div>
          <span className="label">Theme</span>
          <Segmented<ThemeMode> label="Theme" value={s.theme} onChange={(v) => set({ theme: v })} options={[{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }, { value: "system", label: "System" }]} />
        </div>
        <div>
          <span className="label">Text size</span>
          <Segmented<FontSize> label="Text size" value={s.fontSize} onChange={(v) => set({ fontSize: v })} options={[{ value: "s", label: "S" }, { value: "m", label: "M" }, { value: "l", label: "L" }]} />
        </div>
        <div>
          <span className="label">Animation</span>
          <Segmented<AnimationLevel> label="Animation level" value={s.animationLevel} onChange={(v) => set({ animationLevel: v })} options={[{ value: "full", label: "Full" }, { value: "subtle", label: "Subtle" }, { value: "off", label: "Off" }]} />
          <p className="mt-1 text-xs text-muted">Your system&apos;s “reduce motion” setting always wins.</p>
        </div>
      </div>
      <div>
        <span className="label">Palette</span>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {PALETTES.map((p) => (
            <button key={p.id} type="button" aria-pressed={s.palette === p.id} onClick={() => set({ palette: p.id })} className={clsx("rounded-2xl border-2 border-line bg-paper p-3 text-left transition-transform", s.palette === p.id ? "-translate-y-0.5 shadow-hard-sm" : "hover:-translate-y-0.5")}>
              <span className="mb-2 flex gap-1">{COLOR_KEYS.map((k) => <span key={k} className="h-5 w-5 rounded-full border-2 border-line" style={{ background: `rgb(${p.colors[k].base.join(" ")})` }} />)}</span>
              <span className="block font-bold">{s.palette === p.id ? "✓ " : ""}{p.name}</span>
              <span className="block text-xs text-muted">{p.description}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-3">
          <span className="label mb-0">Custom accent</span>
          <input type="color" value={s.customAccent ?? "#F4A6C8"} onChange={(e) => set({ customAccent: e.target.value })} className="h-9 w-14 cursor-pointer rounded-lg border-2 border-line bg-paper" aria-label="Custom accent color" />
        </label>
        {s.customAccent && <button type="button" className="text-sm font-semibold underline" onClick={() => set({ customAccent: undefined })}>Use palette accent</button>}
        <span className="text-xs text-muted">Used for the + button and highlights. Keep it light so ink text stays readable.</span>
      </div>
      <Switch checked={s.easterEggs} onChange={(v) => set({ easterEggs: v })} label="Little surprises" description="Hidden delights and secret charms. Turn off for a strictly-business Lifolio." />
    </Section>
  );
}
