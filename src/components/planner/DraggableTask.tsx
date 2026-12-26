"use client";
import clsx from "clsx";
import { useDraggable, useDroppable } from "@dnd-kit/core";
import type { ISODate, Task } from "@/lib/types";
import { useStore } from "@/store";
import { formatTime } from "@/lib/date";
import { isTaskDone } from "@/lib/selectors";
import { BG } from "@/lib/theme/colors";
import { Checkbox } from "@/components/ui/Checkbox";
import { GripVertical, Repeat } from "lucide-react";

/** Planner task chip: draggable between days/Inbox, and a drop target to insert before. */
export function DraggableTask({ task, date, onOpen }: { task: Task; date: ISODate | null; onOpen: (t: Task) => void }) {
  const recurring = task.recurrence.type !== "none";
  const drag = useDraggable({ id: task.id, data: { task }, disabled: recurring });
  const drop = useDroppable({ id: `before:${task.id}`, data: { date: task.date, beforeId: task.id } });
  const fmt = useStore((s) => s.settings.timeFormat);
  const cat = useStore((s) => s.categories.find((c) => c.id === task.categoryId));
  const toggle = useStore((s) => s.toggleTask);
  const done = date ? isTaskDone(task, date) : task.done;

  return (
    <li ref={drop.setNodeRef} className={clsx("relative", drop.isOver && !drag.isDragging && "before:absolute before:-top-1 before:left-0 before:right-0 before:h-1 before:rounded-full before:bg-ink")}>
      <div
        ref={drag.setNodeRef}
        {...drag.listeners}
        className={clsx(
          "group flex items-start gap-2 rounded-xl border-2 border-transparent px-1.5 py-1 hover:border-line hover:bg-paper",
          !recurring && "cursor-grab active:cursor-grabbing",
          drag.isDragging && "opacity-30",
        )}
      >
        <span className="mt-0.5" onPointerDown={(e) => e.stopPropagation()}>
          <Checkbox size={18} checked={done} color={cat?.color ?? "mint"} onChange={() => toggle(task.id, date ?? "")} label={`Mark “${task.title}” ${done ? "not done" : "done"}`} />
        </span>
        <span className={clsx("mt-1.5 h-2 w-2 shrink-0 rounded-full border-[1.5px] border-line", cat ? BG[cat.color] : "bg-paper")} aria-hidden />
        <button type="button" onClick={() => onOpen(task)} className={clsx("min-w-0 flex-1 text-left text-sm font-medium leading-snug", done && "text-muted line-through")}>
          {task.title}
          {task.time && <span className="ml-1 whitespace-nowrap text-[11px] font-bold text-muted">{formatTime(task.time, fmt)}</span>}
        </button>
        {recurring ? <Repeat size={12} className="mt-1 shrink-0 text-muted" aria-label="Repeats" /> : (
          <button type="button" {...drag.attributes} onKeyDown={drag.listeners?.onKeyDown as React.KeyboardEventHandler | undefined} aria-label={`Move “${task.title}”`}
            className="shrink-0 rounded p-0.5 text-muted opacity-0 focus-visible:opacity-100 group-hover:opacity-100">
            <GripVertical size={14} />
          </button>
        )}
      </div>
    </li>
  );
}

/** What follows the cursor while dragging: tilts in the direction of travel. */
export function DragChip({ task, tilt }: { task: Task; tilt: number }) {
  const cat = useStore((s) => s.categories.find((c) => c.id === task.categoryId));
  return (
    <div className="flex items-center gap-2 rounded-xl border-2 border-line bg-paper px-3 py-2 text-sm font-semibold shadow-hard" style={{ transform: `rotate(${tilt}deg)`, transition: "transform 120ms ease-out" }}>
      <span className={clsx("h-2.5 w-2.5 rounded-full border-[1.5px] border-line", cat ? BG[cat.color] : "bg-paper")} />
      {task.title}
    </div>
  );
}
