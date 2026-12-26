"use client";
import { Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { DayPicker, Field, Switch } from "@/components/ui/Controls";
import { useStore } from "@/store";
import { toastDeleted } from "@/store/ui";
import type { Recurrence, Task } from "@/lib/types";
import { orderedWeekdays, todayISO, weekdayOf } from "@/lib/date";
import { BG } from "@/lib/theme/colors";

type RecType = Recurrence["type"];

/** Edit every task field: title, date/Inbox, time, duration, category, notes, done, recurrence. */
export function TaskEditor({ task, onClose }: { task: Task | null; onClose: () => void }) {
  const [d, setD] = useState<Task | null>(task);
  const categories = useStore((s) => s.categories);
  const weekStart = useStore((s) => s.settings.weekStartsOn);
  useEffect(() => setD(task), [task]);
  if (!d) return <Modal open={false} onClose={onClose}>{null}</Modal>;
  const up = (p: Partial<Task>) => setD({ ...d, ...p });
  const rec = d.recurrence;
  const setRec = (type: RecType) => {
    const map: Record<RecType, Recurrence> = {
      none: { type: "none" }, daily: { type: "daily" }, weekly: { type: "weekly" },
      days: { type: "days", days: d.date ? [weekdayOf(d.date)] : [1, 3, 5] }, interval: { type: "interval", every: 2 },
    };
    up({ recurrence: map[type] });
  };
  const save = () => {
    if (!d.title.trim()) return;
    useStore.getState().updateTask(d.id, { ...d, title: d.title.trim(), date: rec.type !== "none" && !d.date ? todayISO() : d.date });
    onClose();
  };

  return (
    <Modal open={!!task} onClose={onClose} title="Edit plan" width="max-w-xl"
      footer={<>
        <Button variant="ghost" icon={<Trash2 size={15} />} onClick={() => { toastDeleted(d.title, useStore.getState().deleteTask(d.id)); onClose(); }}>Delete</Button>
        <span className="flex-1" />
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="ink" onClick={save}>Save</Button>
      </>}>
      <div className="space-y-4">
        <Field label="Title"><input data-autofocus className="input" value={d.title} onChange={(e) => up({ title: e.target.value })} /></Field>
        <div className="flex flex-wrap gap-3">
          <Field label="Date">
            <div className="flex items-center gap-2">
              <input type="date" className="input w-44" value={d.date ?? ""} onChange={(e) => up({ date: e.target.value || null })} />
              {d.date && rec.type === "none" && <button type="button" className="text-xs font-semibold underline" onClick={() => up({ date: null })}>Move to Inbox</button>}
            </div>
          </Field>
          <Field label="Time"><input type="time" className="input w-32" value={d.time ?? ""} onChange={(e) => up({ time: e.target.value || undefined })} /></Field>
          <Field label="Minutes"><input type="number" min={5} step={5} className="input w-24" value={d.duration ?? ""} onChange={(e) => up({ duration: e.target.value ? Number(e.target.value) : undefined })} /></Field>
        </div>
        <div>
          <span className="label">Category</span>
          <div className="flex flex-wrap gap-1.5">
            <button type="button" onClick={() => up({ categoryId: undefined })} className={`pill text-xs ${!d.categoryId ? "bg-ink text-cream" : "bg-paper"}`}>None</button>
            {categories.map((c) => (
              <button key={c.id} type="button" aria-pressed={d.categoryId === c.id} onClick={() => up({ categoryId: c.id })} className={`pill text-xs on-pastel ${BG[c.color]} ${d.categoryId === c.id ? "shadow-hard-xs ring-2 ring-line ring-offset-1 ring-offset-card" : ""}`}>{c.name}</button>
            ))}
          </div>
        </div>
        <div>
          <span className="label">Repeats</span>
          <select className="input w-56" value={rec.type} onChange={(e) => setRec(e.target.value as RecType)}>
            <option value="none">Doesn&apos;t repeat</option>
            <option value="daily">Every day</option>
            <option value="weekly">Every week</option>
            <option value="days">On certain days</option>
            <option value="interval">Every few days</option>
          </select>
          {rec.type === "days" && <div className="mt-2"><DayPicker value={rec.days} order={orderedWeekdays(weekStart)} onChange={(days) => days.length && up({ recurrence: { type: "days", days: days as never } })} /></div>}
          {rec.type === "interval" && (
            <label className="mt-2 flex items-center gap-2 text-sm font-semibold">Every <input type="number" min={2} max={60} className="input h-9 w-20" value={rec.every} onChange={(e) => up({ recurrence: { type: "interval", every: Math.max(2, Number(e.target.value)) } })} /> days</label>
          )}
        </div>
        <Field label="Notes"><textarea className="input min-h-[5rem]" value={d.notes ?? ""} onChange={(e) => up({ notes: e.target.value || undefined })} /></Field>
        {rec.type === "none" && <Switch checked={d.done} onChange={(done) => up({ done, doneAt: done ? new Date().toISOString() : undefined })} label="Done" />}
      </div>
    </Modal>
  );
}
