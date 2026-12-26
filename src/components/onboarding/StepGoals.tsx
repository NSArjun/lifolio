"use client";
import clsx from "clsx";
import { Plus, X } from "lucide-react";
import { useState } from "react";
import { GOAL_TEMPLATES } from "@/lib/presets/scales";
import { PALETTES } from "@/lib/theme/palettes";
import { COLOR_KEYS, type AnimationLevel } from "@/lib/types";
import { BG } from "@/lib/theme/colors";
import { Segmented } from "@/components/ui/Controls";
import type { StepProps } from "./draft";

export function StepGoals({ draft, update }: StepProps) {
  const [title, setTitle] = useState("");
  const full = draft.goals.length >= 3;
  const add = (g: StepProps["draft"]["goals"][number]) => !full && !draft.goals.some((x) => x.title === g.title) && update({ goals: [...draft.goals, g] });

  return (
    <div className="space-y-7">
      <section>
        <span className="label">Up to 3 goals for {2027} (optional)</span>
        <div className="mb-3 flex flex-wrap gap-2">
          {draft.goals.map((g) => (
            <span key={g.title} className={clsx("pill on-pastel shadow-hard-xs", BG[g.color])}>
              {g.title}
              <button type="button" aria-label={`Remove ${g.title}`} onClick={() => update({ goals: draft.goals.filter((x) => x !== g) })}><X size={14} /></button>
            </span>
          ))}
          {!draft.goals.length && <span className="text-hand text-xl text-muted">Nothing yet. That&apos;s okay too.</span>}
        </div>
        <div className="mb-3 flex flex-wrap gap-2">
          {GOAL_TEMPLATES.filter((t) => !draft.goals.some((g) => g.title === t.title)).map((t) => (
            <button key={t.title} type="button" disabled={full} onClick={() => add({ title: t.title, why: t.why, color: t.color, steps: t.steps })} className="pill bg-paper hover:-translate-y-0.5 disabled:opacity-40">
              <Plus size={14} /> {t.title}
            </button>
          ))}
        </div>
        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); const v = title.trim(); if (v) add({ title: v, why: "", color: COLOR_KEYS[draft.goals.length % 6], steps: [] }); setTitle(""); }}>
          <input className="input max-w-sm" disabled={full} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Or write your own…" aria-label="Custom goal" />
          <button type="submit" disabled={full} className="pill bg-paper shadow-hard-sm disabled:opacity-40"><Plus size={16} /> Add</button>
        </form>
      </section>

      <section>
        <span className="label">Palette</span>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {PALETTES.map((p) => (
            <button key={p.id} type="button" aria-pressed={draft.palette === p.id} onClick={() => update({ palette: p.id })} className={clsx("rounded-2xl border-2 border-line bg-paper p-3 text-left transition-transform", draft.palette === p.id ? "shadow-hard-sm -translate-y-0.5" : "hover:-translate-y-0.5")}>
              <span className="mb-2 flex gap-1">
                {COLOR_KEYS.map((k) => <span key={k} className="h-5 w-5 rounded-full border-2 border-line" style={{ background: `rgb(${p.colors[k].base.join(" ")})` }} />)}
              </span>
              <span className="block text-sm font-bold">{draft.palette === p.id ? "✓ " : ""}{p.name}</span>
            </button>
          ))}
        </div>
      </section>

      <section>
        <span className="label">Animation</span>
        <Segmented<AnimationLevel> label="Animation level" value={draft.animationLevel} onChange={(v) => update({ animationLevel: v })} options={[{ value: "full", label: "Full" }, { value: "subtle", label: "Subtle" }, { value: "off", label: "Off" }]} />
      </section>
    </div>
  );
}
