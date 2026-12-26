"use client";
import { useEffect, useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { ColorPicker, DayPicker, Field, Segmented } from "@/components/ui/Controls";
import { IconPicker } from "@/components/ui/IconPicker";
import { useStore } from "@/store";
import { ALL_DAYS, type Habit } from "@/lib/types";
import { orderedWeekdays } from "@/lib/date";
import { requestReminderPermission } from "@/lib/reminders";

type Draft = Pick<Habit, "name" | "icon" | "color" | "days" | "target" | "reminderTime">;
const blank = (): Draft => ({ name: "", icon: "Sprout", color: "sage", days: [...ALL_DAYS], target: { type: "check" } });

export function HabitEditor({ open, onClose, editing }: { open: boolean; onClose: () => void; editing?: Habit }) {
  const [d, setD] = useState<Draft>(blank);
  const weekStart = useStore((s) => s.settings.weekStartsOn);
  useEffect(() => {
    if (open) setD(editing ? { name: editing.name, icon: editing.icon, color: editing.color, days: editing.days, target: editing.target, reminderTime: editing.reminderTime } : blank());
  }, [open, editing]);
  const up = (p: Partial<Draft>) => setD((x) => ({ ...x, ...p }));
  const save = () => {
    if (!d.name.trim() || !d.days.length) return;
    const s = useStore.getState();
    const clean = { ...d, name: d.name.trim() };
    if (editing) s.updateHabit(editing.id, clean);
    else s.addHabit(clean);
    if (clean.reminderTime) requestReminderPermission();
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? `Edit ${editing.name}` : "New habit"}
      width="max-w-xl"
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="ink" onClick={save} disabled={!d.name.trim() || !d.days.length}>{editing ? "Save" : "Create habit"}</Button>
        </>
      }
    >
      <div className="space-y-4">
        <Field label="Name"><input data-autofocus className="input" value={d.name} onChange={(e) => up({ name: e.target.value })} placeholder="e.g. Morning stretch" maxLength={40} /></Field>
        <div>
          <span className="label">Goal</span>
          <div className="flex flex-wrap items-center gap-3">
            <Segmented<"check" | "count">
              label="Target type"
              value={d.target.type}
              onChange={(t) => up({ target: t === "check" ? { type: "check" } : { type: "count", count: 10, unit: "min" } })}
              options={[{ value: "check", label: "Yes / no" }, { value: "count", label: "Count" }]}
            />
            {d.target.type === "count" && (
              <>
                <input type="number" min={1} aria-label="Count" className="input h-9 w-20" value={d.target.count} onChange={(e) => up({ target: { type: "count", count: Math.max(1, Number(e.target.value)), unit: d.target.type === "count" ? d.target.unit : "" } })} />
                <input aria-label="Unit" className="input h-9 w-28" value={d.target.unit} onChange={(e) => up({ target: { type: "count", count: d.target.type === "count" ? d.target.count : 1, unit: e.target.value } })} placeholder="minutes" />
              </>
            )}
          </div>
        </div>
        <div><span className="label">Scheduled days</span><DayPicker value={d.days} onChange={(days) => up({ days: days as Habit["days"] })} order={orderedWeekdays(weekStart)} /></div>
        <Field label="Reminder (optional)" hint="Lifolio sends a browser notification while it's open.">
          <div className="flex items-center gap-2">
            <input type="time" className="input w-36" value={d.reminderTime ?? ""} onChange={(e) => up({ reminderTime: e.target.value || undefined })} />
            {d.reminderTime && <button type="button" className="text-sm font-semibold underline" onClick={() => up({ reminderTime: undefined })}>Clear</button>}
          </div>
        </Field>
        <div><span className="label">Icon</span><IconPicker value={d.icon} onChange={(icon) => up({ icon })} /></div>
        <div><span className="label">Colour</span><ColorPicker value={d.color} onChange={(color) => up({ color })} /></div>
      </div>
    </Modal>
  );
}
