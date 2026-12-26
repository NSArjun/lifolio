"use client";
import { DndContext, DragOverlay, KeyboardSensor, PointerSensor, pointerWithin, useSensor, useSensors, type CollisionDetection, type DragEndEvent, type DragMoveEvent, type DragStartEvent } from "@dnd-kit/core";
import { useState } from "react";
import type { ISODate, Task } from "@/lib/types";
import { useStore } from "@/store";
import { weekOf } from "@/lib/date";
import { useAnimationLevel } from "@/lib/hooks/useAnimationLevel";
import { DayColumn } from "./DayColumn";
import { DragChip } from "./DraggableTask";

/** Prefer "insert before this task" targets over the column they sit in. */
const collide: CollisionDetection = (args) => {
  const hits = pointerWithin(args);
  const inner = hits.filter((h) => String(h.id).startsWith("before:"));
  return inner.length ? inner : hits;
};

/** 7 day cards + Inbox; tasks drag between them. */
export function WeekView({ anchor, today, onOpen, onOpenDay }: { anchor: ISODate; today: ISODate; onOpen: (t: Task) => void; onOpenDay: (d: ISODate) => void }) {
  const weekStart = useStore((s) => s.settings.weekStartsOn);
  const moveTask = useStore((s) => s.moveTask);
  const level = useAnimationLevel();
  const [active, setActive] = useState<Task | null>(null);
  const [tilt, setTilt] = useState(0);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }), useSensor(KeyboardSensor));
  const days = weekOf(anchor, weekStart);

  const onStart = (e: DragStartEvent) => setActive((e.active.data.current as { task: Task }).task);
  const onMove = (e: DragMoveEvent) => level !== "off" && setTilt(Math.max(-7, Math.min(7, e.delta.x / 25)));
  const onEnd = ({ active: a, over }: DragEndEvent) => {
    setActive(null);
    setTilt(0);
    if (!over) return;
    const data = over.data.current as { date: ISODate | null; beforeId?: string };
    if (data.beforeId === a.id) return;
    moveTask(String(a.id), data.date ?? null, data.beforeId);
  };

  return (
    <DndContext sensors={sensors} collisionDetection={collide} onDragStart={onStart} onDragMove={onMove} onDragEnd={onEnd} onDragCancel={() => setActive(null)}>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {days.map((d) => <DayColumn key={d} date={d} today={today} onOpen={onOpen} onOpenDay={onOpenDay} />)}
        <DayColumn date={null} today={today} onOpen={onOpen} />
      </div>
      <DragOverlay dropAnimation={level === "off" ? null : { duration: 220, easing: "cubic-bezier(0.22,1,0.36,1)", keyframes: ({ transform }) => [
        { transform: `translate(${transform.initial.x}px, ${transform.initial.y}px) rotate(${tilt}deg)` },
        { transform: `translate(${transform.final.x}px, ${transform.final.y}px) rotate(${-tilt / 3}deg)` },
      ] }}>
        {active ? <DragChip task={active} tilt={tilt} /> : null}
      </DragOverlay>
    </DndContext>
  );
}
