"use client";
import clsx from "clsx";
import { useEffect, useState } from "react";
import type { Tracker } from "@/lib/types";
import { BG } from "@/lib/theme/colors";
import { Checkbox } from "@/components/ui/Checkbox";

type P<V> = { tracker: Tracker; value: V | undefined; onChange: (v: V | undefined) => void };

export function YesNo({ tracker, value, onChange }: P<boolean>) {
  return (
    <label className="flex cursor-pointer items-center gap-3">
      <Checkbox checked={!!value} onChange={(v) => onChange(v || undefined)} color={tracker.color} label={tracker.name} size={32} />
      <span className="text-hand text-2xl">{value ? "Done!" : "Not yet"}</span>
    </label>
  );
}

/** Number input that commits on blur/enter so typing isn't interrupted. */
export function NumberInput({ tracker, value, onChange }: P<number>) {
  const [draft, setDraft] = useState(value === undefined ? "" : String(value));
  useEffect(() => setDraft(value === undefined ? "" : String(value)), [value]);
  const commit = () => { const n = parseFloat(draft); onChange(draft.trim() === "" || Number.isNaN(n) ? undefined : n); };
  return (
    <div className="flex items-center gap-2">
      <input inputMode="decimal" aria-label={tracker.name} className="input h-12 w-36 font-display text-2xl font-extrabold" value={draft} placeholder="0" onChange={(e) => setDraft(e.target.value)} onBlur={commit} onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()} />
      {tracker.unit && <span className="text-sm font-semibold text-muted">{tracker.unit}</span>}
    </div>
  );
}

export function TimeInput({ tracker, value, onChange }: P<string>) {
  return <input type="time" aria-label={tracker.name} className="input h-12 w-36 font-display text-xl font-extrabold" value={value ?? ""} onChange={(e) => onChange(e.target.value || undefined)} />;
}

export function TextInput({ tracker, value, onChange }: P<string>) {
  const [draft, setDraft] = useState(value ?? "");
  useEffect(() => setDraft(value ?? ""), [value]);
  return <input aria-label={tracker.name} className="input text-hand text-xl" maxLength={140} value={draft} placeholder="A few words…" onChange={(e) => setDraft(e.target.value)} onBlur={() => onChange(draft.trim() || undefined)} />;
}

export function Tags({ tracker, value, onChange }: P<string[]>) {
  const v = value ?? [];
  return (
    <div className="flex flex-wrap gap-1.5" role="group" aria-label={tracker.name}>
      {(tracker.tagOptions ?? []).map((tag) => {
        const on = v.includes(tag);
        return (
          <button key={tag} type="button" aria-pressed={on} onClick={() => onChange(on ? v.filter((x) => x !== tag) : [...v, tag])} className={clsx("pill text-xs", on ? clsx(BG[tracker.color], "on-pastel shadow-hard-xs") : "bg-paper")}>
            {on ? "✓ " : ""}{tag}
          </button>
        );
      })}
      {!tracker.tagOptions?.length && <span className="text-sm text-muted">Add tag options in the tracker settings.</span>}
    </div>
  );
}

/** Scale as a row of labelled buttons (used when the widget isn't a slider). */
export function ScaleButtons({ tracker, value, onChange }: P<number>) {
  const min = tracker.min ?? 1, max = tracker.max ?? 5;
  return (
    <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label={tracker.name}>
      {Array.from({ length: max - min + 1 }, (_, i) => min + i).map((n) => (
        <button key={n} type="button" role="radio" aria-checked={value === n} onClick={() => onChange(value === n ? undefined : n)} className={clsx("min-w-9 rounded-full border-2 border-line px-2.5 py-1 text-sm font-bold", value === n ? clsx(BG[tracker.color], "on-pastel shadow-hard-xs") : "bg-paper")}>
          {tracker.scaleLabels?.[n - min] ?? n}
        </button>
      ))}
    </div>
  );
}
