"use client";
import { Plus } from "lucide-react";
import { useState } from "react";
import { TRACKER_PRESETS, type TrackerPreset } from "@/lib/presets/trackers";
import { ALL_DAYS, COLOR_KEYS, type TrackerType } from "@/lib/types";
import type { StepProps } from "./draft";
import { PresetPicker } from "./PresetPicker";

const TYPE_LABEL: Record<TrackerType, string> = { boolean: "Yes / no", count: "Count", number: "Number", scale: "Scale", duration: "Minutes", time: "Time of day", tags: "Tags", text: "Short text" };

export function StepTrackers({ draft, update }: StepProps) {
  const [name, setName] = useState("");
  const [type, setType] = useState<TrackerType>("count");
  const customOnes = draft.trackers.filter((t) => !TRACKER_PRESETS.some((p) => p.name === t.name));
  const items = [...TRACKER_PRESETS, ...customOnes].map((t) => ({
    key: t.name, name: t.name, icon: t.icon, color: t.color,
    meta: `${TYPE_LABEL[t.type]}${t.target ? ` · ${t.direction === "lower" ? "under" : "goal"} ${t.target}${t.unit ? ` ${t.unit}` : ""}` : ""}`,
  }));
  const toggle = (key: string) => {
    if (draft.trackers.some((t) => t.name === key)) update({ trackers: draft.trackers.filter((t) => t.name !== key) });
    else update({ trackers: [...draft.trackers, TRACKER_PRESETS.find((p) => p.name === key)!] });
  };
  const add = () => {
    const n = name.trim();
    if (!n || draft.trackers.some((t) => t.name === n)) return;
    const t: TrackerPreset = {
      name: n, icon: "Activity", color: COLOR_KEYS[draft.trackers.length % 6], type, direction: "higher", days: ALL_DAYS,
      widget: type === "count" ? "stepper" : type === "scale" ? "slider" : "input", pinned: true, heroChip: false,
      ...(type === "scale" ? { min: 1, max: 5 } : {}),
    };
    update({ trackers: [...draft.trackers, t] });
    setName("");
  };
  return (
    <PresetPicker
      items={items}
      selected={draft.trackers.map((t) => t.name)}
      onToggle={toggle}
      footer={
        <form className="flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); add(); }}>
          <input className="input max-w-[14rem]" value={name} onChange={(e) => setName(e.target.value)} placeholder="Track something else…" aria-label="Custom tracker name" />
          <select className="input w-auto" value={type} onChange={(e) => setType(e.target.value as TrackerType)} aria-label="Tracker type">
            {(Object.keys(TYPE_LABEL) as TrackerType[]).map((t) => <option key={t} value={t}>{TYPE_LABEL[t]}</option>)}
          </select>
          <button type="submit" className="pill bg-paper shadow-hard-sm"><Plus size={16} /> Add</button>
          <p className="w-full text-xs text-muted">You can fine-tune targets, widgets and schedules any time on the Trackers page.</p>
        </form>
      }
    />
  );
}
