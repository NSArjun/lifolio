"use client";
import clsx from "clsx";
import { RotateCw, Trash2 } from "lucide-react";
import { useState, type RefObject } from "react";
import type { ScrapbookItem } from "@/lib/types";
import type { CharmId, StickerId, TapeId } from "@/lib/presets/charms";
import { useImageURL } from "@/lib/images";
import { strokePath } from "@/lib/freehand";
import { useFreeTransform } from "@/lib/hooks/useFreeTransform";
import { TapeStrip } from "@/components/art/TapeStrip";
import { StickerArt } from "@/components/art/StickerArt";
import { CharmArt } from "@/components/art/CharmArt";

function Face({ item, selected, onCaption }: { item: ScrapbookItem; selected: boolean; onCaption: (c: string) => void }) {
  const url = useImageURL(item.kind === "polaroid" ? item.imageKey : undefined);
  switch (item.kind) {
    case "tape": return <TapeStrip id={(item.ref ?? "plain") as TapeId} width={130} height={28} />;
    case "sticker": return <StickerArt id={item.ref as StickerId} size={64} />;
    case "charm": return <CharmArt id={item.ref as CharmId} size={64} />;
    case "doodle": {
      const w = (item.width ?? 0) + 8, h = Math.max(...(item.points ?? [[0, 0]]).map((p) => p[1])) + 8;
      return <svg width={w} height={h} viewBox={`-4 -4 ${w} ${h}`} aria-hidden><path d={strokePath(item.points ?? [])} className="fill-ink" /></svg>;
    }
    case "polaroid":
      return (
        <div className="w-40 border-2 border-line bg-paper p-2 pb-1 shadow-hard-sm">
          {/* eslint-disable-next-line @next/next/no-img-element -- local blob: URL from IndexedDB, nothing for next/image to optimise */}
          {url ? <img src={url} alt={item.caption || "Scrapbook photo"} draggable={false} className="aspect-square w-full border-2 border-line object-cover" />
            : <div className="aspect-square w-full border-2 border-dashed border-line bg-cream" />}
          {selected ? (
            <input value={item.caption ?? ""} onChange={(e) => onCaption(e.target.value)} onPointerDown={(e) => e.stopPropagation()} placeholder="Caption"
              aria-label="Photo caption" className="mt-1 w-full bg-transparent text-center font-hand text-lg outline-none" />
          ) : <p className="mt-1 h-7 truncate text-center font-hand text-lg">{item.caption}</p>}
        </div>
      );
  }
}

const tool = "grid h-8 w-8 place-items-center rounded-full border-2 border-line bg-paper shadow-hard-xs hover:bg-butter";

/** One scrapbook item: x is % of page width, y is px from the page top. */
export function ScrapPiece({ item, page, selected, fresh, onSelect, onChange, onRemove }: {
  item: ScrapbookItem; page: RefObject<HTMLDivElement>; selected: boolean; fresh: boolean;
  onSelect: (id: string | null) => void; onChange: (patch: Partial<ScrapbookItem>) => void; onRemove: () => void;
}) {
  const [peeling, setPeeling] = useState(false);
  const { el, current, dragging, begin, move, end } = useFreeTransform({
    value: item, container: page, onStart: () => onSelect(item.id),
    toUnits: (dx, dy, r) => [(dx / r.width) * 100, dy],
    clamp: (p, r) => ({ ...p, x: Math.max(-4, Math.min(94, p.x)), y: Math.max(-10, Math.min(r.height - 30, p.y)) }),
    commit: (p) => onChange(p),
  });
  const remove = () => { setPeeling(true); setTimeout(onRemove, 260); };
  const anim = peeling ? "sticker-peel" : fresh ? (item.kind === "tape" ? "tape-unroll" : item.kind === "doodle" ? "" : "sticker-stick") : "";

  return (
    <div className="pointer-events-none absolute" style={{ left: `${current.x}%`, top: current.y, zIndex: dragging ? 50 : item.z }}>
      <div ref={el} role="button" tabIndex={0} aria-label={`${item.kind}. Drag to move.`} aria-pressed={selected}
        onPointerDown={(e) => begin(e, "move")} onPointerMove={move} onPointerUp={end} onPointerCancel={end}
        onKeyDown={(e) => (e.key === "Delete" || e.key === "Backspace") && (e.target as HTMLElement).tagName !== "INPUT" && remove()}
        className={clsx("vision-piece pointer-events-auto relative cursor-grab touch-none select-none", dragging && "!transition-none", selected && "outline-dashed outline-2 outline-offset-4 outline-line")}
        style={{ ["--r" as string]: `${current.rotation}deg`, ["--s" as string]: item.scale, ["--lift" as string]: dragging ? "1.05" : "1" }}>
        <div className={anim}><Face item={item} selected={selected} onCaption={(caption) => onChange({ caption })} /></div>
        {selected && !dragging && (
          <button type="button" aria-label="Rotate" onPointerDown={(e) => begin(e, "rotate")} onPointerMove={move} onPointerUp={end}
            className={clsx(tool, "absolute -right-4 -top-4 cursor-alias touch-none")}><RotateCw size={14} /></button>
        )}
      </div>
      {selected && !dragging && (
        <div className="pointer-events-auto absolute left-0 top-full z-10 mt-3 flex gap-1.5" onPointerDown={(e) => e.stopPropagation()}>
          <button type="button" className={tool} aria-label="Peel off" onClick={remove}><Trash2 size={14} /></button>
        </div>
      )}
    </div>
  );
}
