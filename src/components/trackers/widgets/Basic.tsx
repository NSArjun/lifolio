"use client";
import clsx from "clsx";
import { Minus, Plus } from "lucide-react";
import type { Tracker } from "@/lib/types";
import { cssColor } from "@/lib/theme/colors";
import { BG } from "@/lib/theme/colors";
import { NumberRoll } from "@/components/ui/NumberRoll";
import { ProgressRing } from "@/components/ui/ProgressRing";
import { formatTrackerValue, trackerProgress } from "@/lib/selectors";

type P<V> = { tracker: Tracker; value: V | undefined; onChange: (v: V | undefined) => void };

const stepOf = (t: Tracker) => t.step ?? (t.type === "duration" ? 15 : 1);

export function Stepper({ tracker, value, onChange }: P<number>) {
  const v = value ?? 0, step = stepOf(tracker);
  return (
    <div className="flex items-center gap-3">
      <button type="button" aria-label="Decrease" onClick={() => onChange(Math.max(tracker.min ?? 0, v - step) || undefined)} className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-line bg-paper shadow-hard-xs active:translate-x-px active:translate-y-px active:shadow-none"><Minus size={16} strokeWidth={3} /></button>
      <span className="min-w-[4.5rem] text-center font-display text-3xl font-extrabold">
        {tracker.type === "duration" ? formatTrackerValue(tracker, v) : <NumberRoll value={Math.round(v * 10) / 10} />}
        {tracker.unit && tracker.type !== "duration" && <span className="ml-1 font-sans text-sm font-semibold text-muted">{tracker.unit}</span>}
      </span>
      <button type="button" aria-label="Increase" onClick={() => onChange(tracker.max !== undefined ? Math.min(tracker.max, v + step) : v + step)} className={clsx("flex h-9 w-9 items-center justify-center rounded-full border-2 border-line shadow-hard-xs on-pastel active:translate-x-px active:translate-y-px active:shadow-none", BG[tracker.color])}><Plus size={16} strokeWidth={3} /></button>
    </div>
  );
}

export function Slider({ tracker, value, onChange }: P<number>) {
  const min = tracker.min ?? 0, max = tracker.max ?? (tracker.target ? tracker.target * 1.5 : 10);
  const v = value ?? min;
  const label = tracker.type === "scale" ? tracker.scaleLabels?.[v - min] : undefined;
  return (
    <div className="w-full">
      <div className="mb-1 flex items-baseline justify-between">
        <span className="font-display text-3xl font-extrabold">{value === undefined ? "—" : formatTrackerValue(tracker, v)}{tracker.unit && tracker.type !== "duration" && value !== undefined ? <span className="ml-1 font-sans text-sm text-muted">{tracker.unit}</span> : null}</span>
        {label && tracker.type !== "scale" && <span className="text-hand text-xl">{label}</span>}
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={tracker.step ?? (tracker.type === "scale" ? 1 : 0.5)}
        value={v}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label={tracker.name}
        className="lifolio-range w-full"
        style={{ ["--fill" as string]: cssColor(tracker.color), ["--pct" as string]: `${((v - min) / (max - min || 1)) * 100}%` }}
      />
      {tracker.type === "scale" && tracker.scaleLabels && (
        <div className="mt-1 flex justify-between text-[11px] font-semibold text-muted"><span>{tracker.scaleLabels[0]}</span><span>{tracker.scaleLabels[tracker.scaleLabels.length - 1]}</span></div>
      )}
    </div>
  );
}

export function Ring({ tracker, value, onChange }: P<number>) {
  const v = value ?? 0, step = stepOf(tracker);
  return (
    <div className="flex items-center gap-4">
      <ProgressRing value={trackerProgress(tracker, v)} size={84} stroke={10} color={tracker.color} label={`${tracker.name} ${formatTrackerValue(tracker, v)}`}>
        <span className="font-display text-lg font-extrabold leading-none">{formatTrackerValue(tracker, v)}</span>
        {tracker.target && <span className="text-[10px] font-semibold text-muted">/ {formatTrackerValue(tracker, tracker.target)}</span>}
      </ProgressRing>
      <div className="flex flex-col gap-1.5">
        <button type="button" onClick={() => onChange(v + step)} className={clsx("pill shadow-hard-xs on-pastel", BG[tracker.color])}>+{tracker.type === "duration" ? formatTrackerValue(tracker, step) : step}</button>
        <button type="button" onClick={() => onChange(Math.max(0, v - step) || undefined)} className="pill bg-paper">−{tracker.type === "duration" ? formatTrackerValue(tracker, step) : step}</button>
      </div>
    </div>
  );
}
