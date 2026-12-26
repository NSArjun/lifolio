"use client";
import clsx from "clsx";
import { useRef, useState, type RefObject } from "react";
import type { ISODate, ScrapbookItem } from "@/lib/types";
import { useStore } from "@/store";
import { uid } from "@/lib/id";
import { normaliseStroke, strokePath } from "@/lib/freehand";
import { ScrapPiece } from "./ScrapPiece";

export type NewScrap = Omit<ScrapbookItem, "id" | "z" | "x" | "y" | "rotation" | "scale"> & Partial<Pick<ScrapbookItem, "x" | "y" | "rotation">>;

/** Scrapbook state for one day's page. */
export function useScrapbook(date: ISODate) {
  const items = useStore((s) => s.journal[date]?.scrapbook ?? []);
  const setScrapbook = useStore((s) => s.setScrapbook);
  const [fresh, setFresh] = useState<Set<string>>(new Set());
  const [selected, setSelected] = useState<string | null>(null);
  const write = (next: ScrapbookItem[]) => setScrapbook(date, next);

  const add = (n: NewScrap) => {
    const cur = useStore.getState().journal[date]?.scrapbook ?? [];
    const z = cur.reduce((m, i) => Math.max(m, i.z), 0) + 1;
    const item: ScrapbookItem = { x: 55 + Math.random() * 25, y: 40 + Math.random() * 220, rotation: Math.round(Math.random() * 16 - 8), scale: 1, ...n, id: uid("sb"), z };
    write([...cur, item]);
    setFresh((f) => new Set(f).add(item.id));
    if (n.kind !== "doodle") setSelected(item.id);
  };
  const update = (id: string, patch: Partial<ScrapbookItem>) =>
    write((useStore.getState().journal[date]?.scrapbook ?? []).map((i) => (i.id === id ? { ...i, ...patch } : i)));
  const remove = (id: string) => {
    write((useStore.getState().journal[date]?.scrapbook ?? []).filter((i) => i.id !== id));
    setSelected(null);
  };
  return { items, fresh, selected, setSelected, add, update, remove };
}

type Book = ReturnType<typeof useScrapbook>;

/** Items floating over the paper page, plus a freehand layer while doodling. */
export function ScrapbookLayer({ book, page, doodling }: { book: Book; page: RefObject<HTMLDivElement>; doodling: boolean }) {
  const [stroke, setStroke] = useState<number[][] | null>(null);
  const drawing = useRef(false);
  const pt = (e: React.PointerEvent) => {
    const r = page.current!.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top, e.pressure || 0.5];
  };
  const finish = () => {
    drawing.current = false;
    if (stroke && stroke.length > 2) {
      const n = normaliseStroke(stroke);
      const w = page.current!.getBoundingClientRect().width;
      book.add({ kind: "doodle", points: n.points, width: n.width, x: (n.minX / w) * 100, y: n.minY, rotation: 0 });
    }
    setStroke(null);
  };

  return (
    <div className="pointer-events-none absolute inset-0 z-10">
      {book.items.map((i) => (
        <ScrapPiece key={i.id} item={i} page={page} selected={book.selected === i.id} fresh={book.fresh.has(i.id)}
          onSelect={book.setSelected} onChange={(p) => book.update(i.id, p)} onRemove={() => book.remove(i.id)} />
      ))}
      {doodling && (
        <svg className={clsx("pointer-events-auto absolute inset-0 h-full w-full touch-none cursor-crosshair")} aria-label="Doodle area. Draw with your pointer."
          onPointerDown={(e) => { (e.target as Element).setPointerCapture(e.pointerId); drawing.current = true; setStroke([pt(e)]); }}
          onPointerMove={(e) => drawing.current && setStroke((s) => (s ? [...s, pt(e)] : s))}
          onPointerUp={finish} onPointerCancel={finish}>
          {stroke && <path d={strokePath(stroke)} className="fill-ink" />}
        </svg>
      )}
    </div>
  );
}
