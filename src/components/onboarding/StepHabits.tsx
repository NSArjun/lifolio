"use client";
import { Plus } from "lucide-react";
import { useState } from "react";
import { HABIT_PRESETS } from "@/lib/presets/habits";
import { ALL_DAYS, COLOR_KEYS } from "@/lib/types";
import type { StepProps } from "./draft";
import { PresetPicker } from "./PresetPicker";

export function StepHabits({ draft, update }: StepProps) {
  const [custom, setCustom] = useState("");
  const suggested = (focus: string[]) => focus.some((f) => draft.focusAreas.includes(f));
  const presets = [...HABIT_PRESETS].sort((a, b) => Number(suggested(b.focus)) - Number(suggested(a.focus)));
  const customOnes = draft.habits.filter((h) => !HABIT_PRESETS.some((p) => p.name === h.name));
  const items = [...presets, ...customOnes].map((h) => ({
    key: h.name, name: h.name, icon: h.icon, color: h.color, suggested: suggested(h.focus),
    meta: h.target.type === "count" ? `${h.target.count} ${h.target.unit}` : h.days.length === 7 ? "Every day" : `${h.days.length}× a week`,
  }));
  const toggle = (key: string) => {
    const on = draft.habits.some((h) => h.name === key);
    if (on) update({ habits: draft.habits.filter((h) => h.name !== key) });
    else update({ habits: [...draft.habits, presets.find((p) => p.name === key)!] });
  };
  return (
    <PresetPicker
      items={items}
      selected={draft.habits.map((h) => h.name)}
      onToggle={toggle}
      footer={
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            const name = custom.trim();
            if (!name || draft.habits.some((h) => h.name === name)) return;
            update({ habits: [...draft.habits, { name, icon: "Sprout", color: COLOR_KEYS[draft.habits.length % 6], days: ALL_DAYS, target: { type: "check" }, focus: [] }] });
            setCustom("");
          }}
        >
          <input className="input max-w-sm" value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="Create your own habit…" aria-label="Custom habit name" />
          <button type="submit" className="pill bg-paper shadow-hard-sm"><Plus size={16} /> Add</button>
        </form>
      }
    />
  );
}
