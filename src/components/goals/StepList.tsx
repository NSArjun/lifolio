"use client";
import clsx from "clsx";
import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Plus, X } from "lucide-react";
import { useState } from "react";
import type { Goal, GoalStep } from "@/lib/types";
import { useStore } from "@/store";
import { toastDeleted } from "@/store/ui";
import { MONTH_SHORT } from "@/lib/date";
import { BG } from "@/lib/theme/colors";
import { Checkbox } from "@/components/ui/Checkbox";

function MonthSelect({ value, onChange, label, tint }: { value?: number; onChange: (m?: number) => void; label: string; tint?: string }) {
  return (
    <select aria-label={label} value={value ?? ""} onChange={(e) => onChange(e.target.value === "" ? undefined : Number(e.target.value))}
      className={clsx("cursor-pointer appearance-none rounded-full border-2 border-line px-2 py-0.5 text-center text-[11px] font-bold", value !== undefined && tint ? clsx(tint, "on-pastel") : "border-dashed bg-paper text-muted")}>
      <option value="">No month</option>
      {MONTH_SHORT.map((m, i) => <option key={m} value={i}>{m}</option>)}
    </select>
  );
}

function StepRow({ goal, step }: { goal: Goal; step: GoalStep }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: step.id });
  const toggleStep = useStore((s) => s.toggleStep);
  const updateStep = useStore((s) => s.updateStep);
  const deleteStep = useStore((s) => s.deleteStep);
  return (
    <li ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition, zIndex: isDragging ? 10 : undefined }}
      className={clsx("group flex items-center gap-2 rounded-xl py-1 pr-1", isDragging && "bg-paper shadow-hard-sm")}>
      <button type="button" {...attributes} {...listeners} aria-label={`Reorder ${step.text}`} className="cursor-grab text-muted opacity-40 hover:opacity-100 active:cursor-grabbing">
        <GripVertical size={14} />
      </button>
      <Checkbox checked={step.done} onChange={() => toggleStep(goal.id, step.id)} color={goal.color} label={step.text} size={20} />
      <input value={step.text} aria-label="Step" onChange={(e) => updateStep(goal.id, step.id, { text: e.target.value })}
        className={clsx("min-w-0 flex-1 bg-transparent text-sm font-semibold outline-none focus:underline", step.done && "text-muted line-through")} />
      <MonthSelect value={step.month} tint={BG[goal.color]} onChange={(m) => updateStep(goal.id, step.id, { month: m })} label={`Month for ${step.text}`} />
      <button type="button" aria-label={`Delete ${step.text}`} onClick={() => toastDeleted("Step", deleteStep(goal.id, step.id))}
        className="text-muted opacity-0 hover:text-ink focus:opacity-100 group-hover:opacity-100">
        <X size={14} />
      </button>
    </li>
  );
}

/** Sortable steps with month chips, plus an add-step row. */
export function StepList({ goal }: { goal: Goal }) {
  const reorder = useStore((s) => s.reorderSteps);
  const addStep = useStore((s) => s.addStep);
  const [text, setText] = useState("");
  const [month, setMonth] = useState<number | undefined>(undefined);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));
  const onEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    const ids = goal.steps.map((s) => s.id);
    reorder(goal.id, arrayMove(ids, ids.indexOf(String(active.id)), ids.indexOf(String(over.id))));
  };
  const submit = () => {
    if (!text.trim()) return;
    addStep(goal.id, { text: text.trim(), month });
    setText("");
  };

  return (
    <div>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onEnd}>
        <SortableContext items={goal.steps.map((s) => s.id)} strategy={verticalListSortingStrategy}>
          <ul>{goal.steps.map((s) => <StepRow key={s.id} goal={goal} step={s} />)}</ul>
        </SortableContext>
      </DndContext>
      <form className="mt-1 flex items-center gap-2 pl-5" onSubmit={(e) => { e.preventDefault(); submit(); }}>
        <Plus size={16} className="shrink-0 text-muted" />
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Add a step" aria-label={`Add a step to ${goal.title}`}
          className="min-w-0 flex-1 bg-transparent py-1 text-sm outline-none placeholder:text-muted" />
        {text && <MonthSelect value={month} tint={BG[goal.color]} onChange={setMonth} label="Month for new step" />}
      </form>
    </div>
  );
}
