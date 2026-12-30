"use client";
import clsx from "clsx";
import { ArrowUpToLine, Minus, Plus, RotateCw, Trash2 } from "lucide-react";
import type { VisionItem } from "@/lib/types";
import { useStore } from "@/store";
import { toastDeleted } from "@/store/ui";
import { useImageURL } from "@/lib/images";
import { useFreeTransform } from "@/lib/hooks/useFreeTransform";
import { BG, BG_DEEP, BG_SOFT, TEXT_DEEP } from "@/lib/theme/colors";
import { CharmArt } from "@/components/art/CharmArt";
import { TapeStrip } from "@/components/art/TapeStrip";
import type { CharmId, StickerId, TapeId } from "@/lib/presets/charms";
import { StickerArt } from "@/components/art/StickerArt";
import { DecorArt, type DecorId } from "@/components/art/DecorArt";

function Word({ item }: { item: VisionItem }) {
  const color = item.color ?? "butter";
  switch (item.variant) {
    case "script":
      return <span className="block whitespace-nowrap px-1 font-hand text-5xl font-bold leading-none text-ink [-webkit-text-stroke:7px_rgb(var(--paper))] [paint-order:stroke_fill]">{item.text}</span>;
    case "label":
      return (
        <span className={clsx("block whitespace-nowrap rounded-[3px] px-3 py-1 font-display text-lg font-extrabold uppercase tracking-[0.22em] text-cream shadow-hard-xs", BG_DEEP[color] ?? "bg-ink")}
          style={{ textShadow: "0 1px 0 rgb(255 255 255 / 0.35), 0 -1px 0 rgb(0 0 0 / 0.35)", backgroundImage: "linear-gradient(rgb(255 255 255 / 0.18), transparent 45%, rgb(0 0 0 / 0.12))" }}>
          {item.text}
        </span>
      );
    case "torn":
      return (
        <span className="block" style={{ filter: "drop-shadow(2px 3px 2px rgb(0 0 0 / 0.25))" }}>
          <span className="torn-paper relative block whitespace-nowrap bg-paper px-6 py-3 font-journal text-2xl text-ink">
            <span className={clsx("absolute inset-0", BG_SOFT[color])} aria-hidden />
            <span className="relative">{item.text}</span>
          </span>
        </span>
      );
    case "stamp":
      return (
        <span className={clsx("block whitespace-nowrap rounded-md border-[3px] border-double border-current bg-paper/75 px-3 py-1 font-display text-2xl font-extrabold uppercase tracking-widest", TEXT_DEEP[color === "butter" ? "coral" : color])}
          style={{ WebkitMaskImage: "radial-gradient(circle at 30% 40%, #000 60%, rgb(0 0 0 / 0.75))" }}>
          {item.text}
        </span>
      );
    default:
      return (
        <span className={clsx("block whitespace-nowrap rounded-2xl border-2 border-line px-4 py-2 font-display text-2xl font-extrabold shadow-hard-sm on-pastel", BG[color])}>
          {item.text}
        </span>
      );
  }
}

function Face({ item }: { item: VisionItem }) {
  const url = useImageURL(item.kind === "photo" ? item.imageKey : undefined);
  if (item.kind === "photo")
    return (
      <div className="relative w-44 rounded-sm border-2 border-line bg-paper p-2 pb-7 shadow-hard-sm">
        <span className="absolute -left-5 -top-2 -rotate-[32deg]" aria-hidden><TapeStrip id="plain" width={58} height={16} /></span>
        <span className="absolute -right-5 -top-2 rotate-[32deg]" aria-hidden><TapeStrip id="plain" width={58} height={16} /></span>
        {/* eslint-disable-next-line @next/next/no-img-element -- local blob: URL from IndexedDB, nothing for next/image to optimise */}
        {url ? <img src={url} alt={item.text || "Vision photo"} draggable={false} className="aspect-square w-full border-2 border-line object-cover" />
          : <div className="aspect-square w-full border-2 border-dashed border-line bg-cream" />}
        {item.text && <p className="mt-1 truncate text-center font-hand text-lg">{item.text}</p>}
      </div>
    );
  if (item.kind === "tape") return <TapeStrip id={(item.ref ?? "plain") as TapeId} width={140} height={30} />;
  if (item.kind === "charm") return <CharmArt id={item.ref as CharmId} size={80} />;
  if (item.kind === "sticker") return <StickerArt id={(item.ref ?? "star") as StickerId} size={76} />;
  if (item.kind === "decor") return <DecorArt id={(item.ref ?? "sparkle") as DecorId} height={item.ref === "pin" ? 48 : 64} />;
  if (item.kind === "note")
    return (
      <div className={clsx("relative w-40 px-3.5 pb-4 pt-6 font-journal text-xl leading-7 text-ink on-pastel", BG[item.color ?? "butter"])}
        style={{ boxShadow: "1px 2px 0 rgb(0 0 0 / 0.08), 4px 10px 12px -6px rgb(0 0 0 / 0.35)", borderBottomRightRadius: "18px 6px" }}>
        <span className="absolute inset-x-0 top-0 h-4 bg-ink/10" aria-hidden />
        <p className="whitespace-pre-wrap break-words">{item.text}</p>
      </div>
    );
  return <Word item={item} />;
}

const tool = "grid h-8 w-8 place-items-center rounded-full border-2 border-line bg-paper shadow-hard-xs hover:bg-butter";

/** A draggable, rotatable piece on the vision board. Positions are % of the board. */
export function VisionPiece({ item, board, selected, onSelect }: { item: VisionItem; board: React.RefObject<HTMLDivElement>; selected: boolean; onSelect: (id: string | null) => void }) {
  const { updateVisionItem, deleteVisionItem } = useStore.getState();
  const maxZ = useStore((s) => s.vision.reduce((m, v) => Math.max(m, v.z), 0));
  const { el, current: cur, dragging, begin, move, end } = useFreeTransform({
    value: item, container: board, onStart: () => onSelect(item.id),
    toUnits: (dx, dy, r) => [(dx / r.width) * 100, (dy / r.height) * 100],
    clamp: (p) => ({ ...p, x: Math.max(-5, Math.min(92, p.x)), y: Math.max(-5, Math.min(90, p.y)) }),
    commit: (p) => updateVisionItem(item.id, p),
  });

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
