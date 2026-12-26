"use client";
import clsx from "clsx";
import { ArrowUpToLine, Minus, Plus, RotateCw, Trash2 } from "lucide-react";
import { useRef, useState, type PointerEvent as RPE } from "react";
import type { VisionItem } from "@/lib/types";
import { useStore } from "@/store";
import { toastDeleted } from "@/store/ui";
import { useImageURL } from "@/lib/images";
import { BG } from "@/lib/theme/colors";
import { CharmArt } from "@/components/art/CharmArt";
import { TapeStrip } from "@/components/art/TapeStrip";
import type { CharmId, TapeId } from "@/lib/presets/charms";

function Face({ item }: { item: VisionItem }) {
  const url = useImageURL(item.kind === "photo" ? item.imageKey : undefined);
  if (item.kind === "photo")
    return (
      <div className="w-44 rounded-sm border-2 border-line bg-paper p-2 pb-7 shadow-hard-sm">
        {url ? <img src={url} alt={item.text || "Vision photo"} draggable={false} className="aspect-square w-full border-2 border-line object-cover" />
          : <div className="aspect-square w-full border-2 border-dashed border-line bg-cream" />}
        {item.text && <p className="mt-1 truncate text-center font-hand text-lg">{item.text}</p>}
      </div>
    );
  if (item.kind === "tape") return <TapeStrip id={(item.ref ?? "plain") as TapeId} width={140} height={30} />;
  if (item.kind === "charm") return <CharmArt id={item.ref as CharmId} size={72} />;
  return (
    <span className={clsx("block whitespace-nowrap rounded-2xl border-2 border-line px-4 py-2 font-display text-2xl font-extrabold shadow-hard-sm on-pastel", BG[item.color ?? "butter"])}>
      {item.text}
    </span>
  );
}

const tool = "grid h-8 w-8 place-items-center rounded-full border-2 border-line bg-paper shadow-hard-xs hover:bg-butter";

/** A draggable, rotatable piece on the vision board. Positions are % of the board. */
export function VisionPiece({ item, board, selected, onSelect }: { item: VisionItem; board: React.RefObject<HTMLDivElement>; selected: boolean; onSelect: (id: string | null) => void }) {
  const { updateVisionItem, deleteVisionItem } = useStore.getState();
  const maxZ = useStore((s) => s.vision.reduce((m, v) => Math.max(m, v.z), 0));
  const [live, setLive] = useState<{ x: number; y: number; rotation: number } | null>(null);
  const el = useRef<HTMLDivElement>(null);
  const mode = useRef<"move" | "rotate" | null>(null);
  const start = useRef({ px: 0, py: 0, x: 0, y: 0, angle: 0, rotation: 0 });
  const cur = live ?? item;

  const center = () => {
    const r = el.current!.getBoundingClientRect();
    return { cx: r.left + r.width / 2, cy: r.top + r.height / 2 };
  };
  const begin = (e: RPE, m: "move" | "rotate") => {
    e.stopPropagation();
    (e.target as Element).setPointerCapture(e.pointerId);
    mode.current = m;
    onSelect(item.id);
    const { cx, cy } = center();
    start.current = { px: e.clientX, py: e.clientY, x: item.x, y: item.y, angle: Math.atan2(e.clientY - cy, e.clientX - cx), rotation: item.rotation };
    setLive({ x: item.x, y: item.y, rotation: item.rotation });
  };
  const move = (e: RPE) => {
    if (!mode.current || !board.current) return;
    const b = board.current.getBoundingClientRect();
    const s = start.current;
    if (mode.current === "move") {
      const x = Math.max(-5, Math.min(92, s.x + ((e.clientX - s.px) / b.width) * 100));
      const y = Math.max(-5, Math.min(90, s.y + ((e.clientY - s.py) / b.height) * 100));
      setLive({ x, y, rotation: s.rotation });
    } else {
      const { cx, cy } = center();
      const a = Math.atan2(e.clientY - cy, e.clientX - cx);
      setLive({ x: s.x, y: s.y, rotation: Math.round(s.rotation + ((a - s.angle) * 180) / Math.PI) });
    }
  };
  const end = () => {
    if (live) updateVisionItem(item.id, live);
    mode.current = null;
    setLive(null);
  };
  const dragging = !!live;

  return (
    <div className="pointer-events-none absolute" style={{ left: `${cur.x}%`, top: `${cur.y}%`, zIndex: dragging ? 999 : item.z }}>
      <div ref={el} role="button" tabIndex={0} aria-label={`${item.kind}${item.text ? `: ${item.text}` : ""}. Drag to move.`} aria-pressed={selected}
        onPointerDown={(e) => begin(e, "move")} onPointerMove={move} onPointerUp={end} onPointerCancel={end}
        onKeyDown={(e) => {
          const k: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
          if (k[e.key]) { e.preventDefault(); updateVisionItem(item.id, { x: item.x + k[e.key][0], y: item.y + k[e.key][1] }); }
          if (e.key === "Delete" || e.key === "Backspace") toastDeleted("Piece", deleteVisionItem(item.id));
        }}
        className={clsx("vision-piece pointer-events-auto relative cursor-grab touch-none select-none active:cursor-grabbing", dragging && "!transition-none", selected && "outline-dashed outline-2 outline-offset-4 outline-line")}
        style={{ ["--r" as string]: `${cur.rotation}deg`, ["--s" as string]: item.scale, ["--lift" as string]: dragging ? "1.06" : "1" }}>
        <Face item={item} />
        {selected && !dragging && (
          <button type="button" aria-label="Rotate" onPointerDown={(e) => begin(e, "rotate")} onPointerMove={move} onPointerUp={end}
            className={clsx(tool, "absolute -right-4 -top-4 cursor-alias touch-none")}><RotateCw size={14} /></button>
        )}
      </div>
      {selected && !dragging && (
        <div className="pointer-events-auto absolute left-0 top-full z-10 mt-3 flex gap-1.5" onPointerDown={(e) => e.stopPropagation()}>
          <button type="button" className={tool} aria-label="Smaller" onClick={() => updateVisionItem(item.id, { scale: Math.max(0.5, +(item.scale - 0.1).toFixed(2)) })}><Minus size={14} /></button>
          <button type="button" className={tool} aria-label="Bigger" onClick={() => updateVisionItem(item.id, { scale: Math.min(2.2, +(item.scale + 0.1).toFixed(2)) })}><Plus size={14} /></button>
          <button type="button" className={tool} aria-label="Bring to front" onClick={() => updateVisionItem(item.id, { z: maxZ + 1 })}><ArrowUpToLine size={14} /></button>
          <button type="button" className={tool} aria-label="Remove from board" onClick={() => { onSelect(null); toastDeleted("Piece", deleteVisionItem(item.id)); }}><Trash2 size={14} /></button>
        </div>
      )}
    </div>
  );
}
