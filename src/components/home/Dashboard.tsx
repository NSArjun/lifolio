"use client";
import clsx from "clsx";
import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, arrayMove, rectSortingStrategy, sortableKeyboardCoordinates, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { EyeOff, GripVertical } from "lucide-react";
import type { CardSize, ISODate, LayoutItem } from "@/lib/types";
import { useStore } from "@/store";
import { useUI } from "@/store/ui";
import { useIsMobile } from "@/lib/hooks/useMediaQuery";
import { CARDS, SPAN } from "./cards/registry";

function SortableCard({ item, date, today, editing, onSize, onHide }: { item: LayoutItem; date: ISODate; today: ISODate; editing: boolean; onSize: (s: CardSize) => void; onHide: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: item.id, disabled: !editing });
  const { Cmp, name } = CARDS[item.id];
  const style = { transform: `${CSS.Transform.toString(transform) ?? ""}${isDragging ? " rotate(1.5deg)" : ""}`, transition, zIndex: isDragging ? 30 : undefined };
  return (
    <div ref={setNodeRef} style={style} className={clsx(SPAN[item.size], "relative min-w-0")}>
      <div className={clsx("h-full", editing && !isDragging && "wiggle", editing && "pointer-events-none select-none")} style={editing ? { animationDelay: `${(item.id.length % 5) * -0.13}s` } : undefined}>
        <Cmp date={date} today={today} />
      </div>
      {editing && (
        <div className="absolute inset-0 z-10 flex flex-col justify-between rounded-card border-2 border-dashed border-line bg-cream/40 p-2">
          <div className="flex items-center justify-between gap-2">
            <button type="button" {...attributes} {...listeners} aria-label={`Drag ${name}`} className="flex cursor-grab items-center gap-1 rounded-full border-2 border-line bg-paper px-3 py-1 text-xs font-bold shadow-hard-xs active:cursor-grabbing">
              <GripVertical size={14} /> {name}
            </button>
            <button type="button" onClick={onHide} aria-label={`Hide ${name}`} className="rounded-full border-2 border-line bg-paper p-1.5 shadow-hard-xs"><EyeOff size={14} /></button>
          </div>
          <div className="flex justify-end">
            <div role="radiogroup" aria-label={`${name} size`} className="flex rounded-full border-2 border-line bg-paper p-0.5 shadow-hard-xs">
              {(["s", "m", "l"] as CardSize[]).map((s) => (
                <button key={s} type="button" role="radio" aria-checked={item.size === s} onClick={() => onSize(s)} className={clsx("h-7 w-7 rounded-full text-xs font-bold uppercase", item.size === s ? "bg-ink text-cream" : "")}>{s}</button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/** 12-column bento grid of dashboard cards, with an "Edit layout" mode. */
export function Dashboard({ date, today }: { date: ISODate; today: ISODate }) {
  const mobile = useIsMobile();
  const bp = mobile ? "mobile" : "desktop";
  const layout = useStore((s) => s.settings.layout[bp]);
  const setLayout = useStore((s) => s.setLayout);
  const editing = useUI((s) => s.editLayout);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));
  const visible = layout.filter((i) => !i.hidden);
  const patch = (id: string, p: Partial<LayoutItem>) => setLayout(bp, layout.map((i) => (i.id === id ? { ...i, ...p } : i)));

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    const from = layout.findIndex((i) => i.id === active.id);
    const to = layout.findIndex((i) => i.id === over.id);
    setLayout(bp, arrayMove(layout, from, to));
  };

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
      <SortableContext items={visible.map((i) => i.id)} strategy={rectSortingStrategy}>
        <div className="grid grid-flow-row-dense grid-cols-2 gap-4 md:grid-cols-12 md:gap-6">
          {visible.map((item) => (
            <SortableCard key={item.id} item={item} date={date} today={today} editing={editing} onSize={(size) => patch(item.id, { size })} onHide={() => patch(item.id, { hidden: true })} />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}
