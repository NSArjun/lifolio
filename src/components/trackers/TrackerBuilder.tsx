"use client";
import { useEffect, useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { ColorPicker, DayPicker, Field, Segmented, Switch } from "@/components/ui/Controls";
import { IconPicker } from "@/components/ui/IconPicker";
import { useStore } from "@/store";
import { ALL_DAYS, type Tracker, type TrackerType, type TrackerValue } from "@/lib/types";
import { orderedWeekdays } from "@/lib/date";
import { TrackerInput, widgetsFor } from "./TrackerWidget";
import { BuilderNumbers } from "./BuilderNumbers";

export const TYPE_INFO: Record<TrackerType, { label: string; hint: string }> = {
  boolean: { label: "Yes / no", hint: "Did it happen today?" },
  count: { label: "Count", hint: "Glasses, pages, cups…" },
  number: { label: "Number", hint: "Weight, steps, money…" },
  scale: { label: "Scale", hint: "1–5 with your own labels" },
  duration: { label: "Duration", hint: "Minutes of something" },
  time: { label: "Time of day", hint: "Bedtime, wake-up…" },
  tags: { label: "Tags", hint: "Pick from a few options" },
  text: { label: "Short text", hint: "One line a day" },
};
const WIDGET_LABEL: Record<Tracker["widget"], string> = { icons: "Icons", slider: "Slider", stepper: "Stepper", ring: "Ring", input: "Input" };

export type TrackerDraft = Omit<Tracker, "id" | "order" | "archived">;
const blank = (): TrackerDraft => ({ name: "", icon: "Activity", color: "sky", type: "count", unit: "", direction: "higher", days: [...ALL_DAYS], widget: "stepper", pinned: true, heroChip: false, target: 5 });

export function TrackerBuilder({ open, onClose, editing }: { open: boolean; onClose: () => void; editing?: Tracker }) {
  const [d, setD] = useState<TrackerDraft>(blank);
  const [preview, setPreview] = useState<TrackerValue | undefined>(undefined);
  const weekStart = useStore((s) => s.settings.weekStartsOn);
  const { addTracker, updateTracker } = useStore.getState();
  useEffect(() => { if (open) { setD(editing ? { ...editing } : blank()); setPreview(undefined); } }, [open, editing]);
  const up = (p: Partial<TrackerDraft>) => setD((x) => ({ ...x, ...p }));
  const setType = (type: TrackerType) => {
    const widgets = widgetsFor(type);
    up({ type, widget: widgets.includes(d.widget) ? d.widget : widgets[0], ...(type === "scale" ? { min: d.min ?? 1, max: d.max ?? 5 } : {}), ...(type === "tags" && !d.tagOptions ? { tagOptions: ["A", "B", "C"] } : {}) });
    setPreview(undefined);
  };
  const save = () => {
    if (!d.name.trim()) return;
    const clean = { ...d, name: d.name.trim() };
    if (editing) updateTracker(editing.id, clean); else addTracker(clean);
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={editing ? `Edit ${editing.name}` : "New tracker"} width="max-w-3xl"
      footer={<><Button onClick={onClose}>Cancel</Button><Button variant="ink" onClick={save} disabled={!d.name.trim()}>{editing ? "Save changes" : "Create tracker"}</Button></>}>
      <div className="grid gap-6 md:grid-cols-[1fr_260px]">
        <div className="space-y-4">
          <Field label="Name"><input data-autofocus className="input" value={d.name} onChange={(e) => up({ name: e.target.value })} placeholder="e.g. Cups of tea" maxLength={40} /></Field>
          <div>
            <span className="label">Type</span>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
              {(Object.keys(TYPE_INFO) as TrackerType[]).map((t) => (
                <button key={t} type="button" aria-pressed={d.type === t} onClick={() => setType(t)} className={`rounded-xl border-2 border-line px-2 py-1.5 text-left ${d.type === t ? "bg-ink text-cream" : "bg-paper hover:-translate-y-px"}`}>
                  <span className="block text-sm font-bold">{TYPE_INFO[t].label}</span>
                  <span className={`block text-[11px] ${d.type === t ? "text-cream/70" : "text-muted"}`}>{TYPE_INFO[t].hint}</span>
                </button>
              ))}
            </div>
          </div>
          <BuilderNumbers d={d} up={up} />
          <div><span className="label">Icon</span><IconPicker value={d.icon} onChange={(icon) => up({ icon })} /></div>
          <div><span className="label">Colour</span><ColorPicker value={d.color} onChange={(color) => up({ color })} /></div>
          <div><span className="label">Schedule</span><DayPicker value={d.days} onChange={(days) => up({ days: days as TrackerDraft["days"] })} order={orderedWeekdays(weekStart)} /></div>
        </div>
        <aside className="space-y-4">
          {widgetsFor(d.type).length > 1 && (
            <div><span className="label">Widget</span>
              <Segmented size="sm" label="Widget style" value={d.widget} onChange={(widget) => setD((x) => ({ ...x, widget }))} options={widgetsFor(d.type).map((w) => ({ value: w, label: WIDGET_LABEL[w] }))} />
            </div>
          )}
          <div className="rounded-2xl border-2 border-dashed border-line p-4">
            <span className="label">Preview</span>
            <p className="mb-2 font-bold">{d.name || "Your tracker"}</p>
            <TrackerInput tracker={{ ...d, id: "preview", order: 0, archived: false }} value={preview} onChange={setPreview} />
          </div>
          <Switch checked={d.pinned} onChange={(pinned) => up({ pinned })} label="Pin to dashboard" />
          <Switch checked={d.heroChip} onChange={(heroChip) => up({ heroChip })} label="Show as a hero chip" />
        </aside>
      </div>
    </Modal>
  );
}
