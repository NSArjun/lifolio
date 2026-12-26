"use client";
import clsx from "clsx";
import { motion } from "framer-motion";
import { Repeat, Timer, Trash2 } from "lucide-react";
import type { ISODate, Task } from "@/lib/types";
import { useStore } from "@/store";
import { toastDeleted } from "@/store/ui";
import { isTaskDone } from "@/lib/selectors";
import { formatTime } from "@/lib/date";
import { BG } from "@/lib/theme/colors";
import { Checkbox } from "@/components/ui/Checkbox";
import { useAnimationLevel } from "@/lib/hooks/useAnimationLevel";
import { crumple } from "@/lib/motion";

/** One task/event line: stamp checkbox, time, category dot, title, meta chips. Deleting crumples it. */
export function TaskRow({ task, date, compact, onOpen }: { task: Task; date: ISODate; compact?: boolean; onOpen?: () => void }) {
  const level = useAnimationLevel();
  const fmt = useStore((s) => s.settings.timeFormat);
  const cat = useStore((s) => s.categories.find((c) => c.id === task.categoryId));
  const toggle = useStore((s) => s.toggleTask);
  const done = isTaskDone(task, date);

  return (
    <motion.li layout={level !== "off" ? "position" : false} exit={crumple(level).exit} className="group flex items-center gap-2.5 py-1">
      <Checkbox checked={done} onChange={() => toggle(task.id, date)} color={cat?.color ?? "mint"} label={`Mark “${task.title}” ${done ? "not done" : "done"}`} />
      {task.time && <span className="w-14 shrink-0 text-xs font-bold tabular-nums text-muted">{formatTime(task.time, fmt)}</span>}
      <span className={clsx("h-2.5 w-2.5 shrink-0 rounded-full border-[1.5px] border-line", cat ? BG[cat.color] : "bg-paper")} aria-hidden title={cat?.name} />
      <button type="button" onClick={onOpen} className={clsx("min-w-0 flex-1 truncate text-left text-[15px] font-medium", done && "text-muted line-through decoration-2", !onOpen && "cursor-default")}>
        {task.title}
      </button>
      {!compact && task.duration && <span className="hidden shrink-0 items-center gap-0.5 text-[11px] font-semibold text-muted sm:inline-flex"><Timer size={11} />{task.duration}m</span>}
      {task.recurrence.type !== "none" && <Repeat size={12} className="shrink-0 text-muted" aria-label="Repeats" />}
      <button
        type="button"
        aria-label={`Delete “${task.title}”`}
        onClick={() => toastDeleted(task.title, useStore.getState().deleteTask(task.id))}
        className="shrink-0 rounded-full p-1 text-muted opacity-0 transition-opacity hover:text-ink focus-visible:opacity-100 group-hover:opacity-100"
      >
        <Trash2 size={14} />
      </button>
    </motion.li>
  );
}
