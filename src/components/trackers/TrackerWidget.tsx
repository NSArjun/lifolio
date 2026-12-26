"use client";
import type { ISODate, Tracker, TrackerValue } from "@/lib/types";
import { useStore } from "@/store";
import { Droplets } from "./widgets/Droplets";
import { Ring, Slider, Stepper } from "./widgets/Basic";
import { NumberInput, ScaleButtons, Tags, TextInput, TimeInput, YesNo } from "./widgets/Inputs";

/** Store-bound widget for a tracker on a date. */
export function TrackerWidget({ tracker, date }: { tracker: Tracker; date: ISODate }) {
  const value = useStore((s) => s.trackerEntries[tracker.id]?.[date]);
  const setValue = useStore((s) => s.setTrackerValue);
  return <TrackerInput tracker={tracker} value={value} onChange={(v) => setValue(tracker.id, date, v)} />;
}

/** Renders the right input for any tracker type × widget style. */
export function TrackerInput({ tracker, value, onChange: on }: { tracker: Tracker; value: TrackerValue | undefined; onChange: (v: TrackerValue | undefined) => void }) {
  const num = typeof value === "number" ? value : undefined;

  switch (tracker.type) {
    case "boolean": return <YesNo tracker={tracker} value={value === true} onChange={on} />;
    case "tags": return <Tags tracker={tracker} value={Array.isArray(value) ? value : undefined} onChange={on} />;
    case "text": return <TextInput tracker={tracker} value={typeof value === "string" ? value : undefined} onChange={on} />;
    case "time": return <TimeInput tracker={tracker} value={typeof value === "string" ? value : undefined} onChange={on} />;
    case "scale": return tracker.widget === "slider" ? <Slider tracker={tracker} value={num} onChange={on} /> : <ScaleButtons tracker={tracker} value={num} onChange={on} />;
  }
  switch (tracker.widget) {
    case "icons": return <Droplets tracker={tracker} value={num ?? 0} onChange={(v) => on(v || undefined)} />;
    case "slider": return <Slider tracker={tracker} value={num} onChange={on} />;
    case "ring": return <Ring tracker={tracker} value={num} onChange={on} />;
    case "stepper": return <Stepper tracker={tracker} value={num} onChange={on} />;
    default: return <NumberInput tracker={tracker} value={num} onChange={on} />;
  }
}

/** Which widget styles make sense for a tracker type. */
export function widgetsFor(type: Tracker["type"]): Tracker["widget"][] {
  switch (type) {
    case "count": return ["icons", "stepper", "ring", "slider", "input"];
    case "number": case "duration": return ["input", "stepper", "slider", "ring"];
    case "scale": return ["slider", "input"];
    default: return ["input"];
  }
}
