"use client";
import clsx from "clsx";
import { useEffect, useState } from "react";
import type { ColorKey, Goal } from "@/lib/types";
import { useStore } from "@/store";
import { GOAL_TEMPLATES } from "@/lib/presets/scales";
import { BG } from "@/lib/theme/colors";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { ColorPicker, Field } from "@/components/ui/Controls";

interface Draft { title: string; why: string; color: ColorKey; categoryId?: string; steps: string[] }
const blank: Draft = { title: "", why: "", color: "butter", steps: [] };

/** Create or edit a goal; new goals can start from a template. */
export function GoalEditor({ open, editing, onClose }: { open: boolean; editing?: Goal; onClose: () => void }) {
  const categories = useStore((s) => s.goalCategories);
  const { addGoal, updateGoal } = useStore.getState();
  const [d, setD] = useState<Draft>(blank);

  useEffect(() => {
    if (!open) return;
    setD(editing ? { title: editing.title, why: editing.why, color: editing.color, categoryId: editing.categoryId, steps: [] } : blank);
  }, [open, editing]);

  const save = () => {
    if (!d.title.trim()) return;
    const base = { title: d.title.trim(), why: d.why.trim(), color: d.color, categoryId: d.categoryId };
    if (editing) updateGoal(editing.id, base);
    else addGoal({ ...base, stepTexts: d.steps });
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={editing ? "Edit goal" : "New goal"}
      footer={<div className="flex justify-end gap-2"><Button variant="ghost" onClick={onClose}>Cancel</Button><Button variant="ink" onClick={save} disabled={!d.title.trim()}>{editing ? "Save" : "Add goal"}</Button></div>}>
      <div className="space-y-4">
        {!editing && (
          <div>
            <p className="label mb-2">Start from an idea</p>
            <div className="flex flex-wrap gap-2">
              {GOAL_TEMPLATES.map((t) => (
                <button key={t.title} type="button" onClick={() => setD({ ...d, title: t.title, why: t.why, color: t.color, steps: t.steps })}
                  className={clsx("pill text-xs on-pastel", BG[t.color], d.title === t.title && "ring-2 ring-line ring-offset-2 ring-offset-paper")}>
                  {t.title}
                </button>
              ))}
            </div>
          </div>
        )}
        <Field label="Goal">
          <input className="input w-full" value={d.title} onChange={(e) => setD({ ...d, title: e.target.value })} placeholder="Something you'd love to have done by December" autoFocus />
        </Field>
        <Field label="Why it matters">
          <textarea className="input min-h-[4.5rem] w-full font-hand text-xl" value={d.why} onChange={(e) => setD({ ...d, why: e.target.value })} placeholder="Future you will thank you because…" />
        </Field>
        <Field label="Category">
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setD({ ...d, categoryId: undefined })} className={clsx("pill bg-paper text-xs", !d.categoryId && "bg-ink text-cream")}>None</button>
            {categories.map((c) => (
              <button key={c.id} type="button" onClick={() => setD({ ...d, categoryId: c.id, color: d.categoryId ? d.color : c.color })}
                className={clsx("pill text-xs on-pastel", BG[c.color], d.categoryId === c.id && "ring-2 ring-line ring-offset-2 ring-offset-paper")} aria-pressed={d.categoryId === c.id}>
                {c.name}
              </button>
            ))}
          </div>
        </Field>
        <ColorPicker value={d.color} onChange={(color) => setD({ ...d, color })} />
        {!editing && d.steps.length > 0 && (
          <p className="text-sm text-muted">Starts with {d.steps.length} steps. Edit them on the card after adding.</p>
        )}
      </div>
    </Modal>
  );
}
