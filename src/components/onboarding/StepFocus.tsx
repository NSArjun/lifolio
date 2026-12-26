"use client";
import clsx from "clsx";
import { Plus } from "lucide-react";
import { useState } from "react";
import { FOCUS_AREAS } from "@/lib/presets/scales";
import { COLOR_KEYS } from "@/lib/types";
import { BG } from "@/lib/theme/colors";
import type { StepProps } from "./draft";

export function StepFocus({ draft, update }: StepProps) {
  const [custom, setCustom] = useState("");
  const all = Array.from(new Set([...FOCUS_AREAS, ...draft.focusAreas]));
  const toggle = (a: string) =>
    update({ focusAreas: draft.focusAreas.includes(a) ? draft.focusAreas.filter((x) => x !== a) : [...draft.focusAreas, a] });
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-3">
        {all.map((a, i) => {
          const on = draft.focusAreas.includes(a);
          return (
            <button key={a} type="button" aria-pressed={on} onClick={() => toggle(a)} className={clsx("rounded-full border-2 border-line px-5 py-2.5 text-base font-bold transition-transform", on ? clsx(BG[COLOR_KEYS[i % 6]], "on-pastel shadow-hard-sm -translate-y-0.5") : "bg-paper hover:-translate-y-0.5")}>
              {on ? "✓ " : ""}{a}
            </button>
          );
        })}
      </div>
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          const v = custom.trim();
          if (v && !draft.focusAreas.includes(v)) update({ focusAreas: [...draft.focusAreas, v] });
          setCustom("");
        }}
      >
        <input className="input max-w-xs" value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="Add your own…" aria-label="Custom focus area" />
        <button type="submit" className="pill bg-paper shadow-hard-sm" aria-label="Add focus area"><Plus size={16} /> Add</button>
      </form>
    </div>
  );
}
