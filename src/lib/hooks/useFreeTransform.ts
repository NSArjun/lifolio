"use client";
import { useRef, useState, type PointerEvent as RPE, type RefObject } from "react";

export interface Placement { x: number; y: number; rotation: number }

interface Options {
  value: Placement;
  container: RefObject<HTMLElement>;
  /** Convert a pixel delta into the item's units (e.g. % of the container). */
  toUnits: (dx: number, dy: number, rect: DOMRect) => [number, number];
  clamp?: (p: Placement, rect: DOMRect) => Placement;
  commit: (p: Placement) => void;
  onStart?: () => void;
}

/** Pointer drag to move and a handle to rotate; commits once on release. */
export function useFreeTransform({ value, container, toUnits, clamp, commit, onStart }: Options) {
  const [live, setLive] = useState<Placement | null>(null);
  const el = useRef<HTMLDivElement>(null);
  const mode = useRef<"move" | "rotate" | null>(null);
  const start = useRef({ px: 0, py: 0, angle: 0, value });
  const latest = useRef<Placement | null>(null);

  const center = () => {
    const r = el.current!.getBoundingClientRect();
    return { cx: r.left + r.width / 2, cy: r.top + r.height / 2 };
  };
  const set = (p: Placement) => { latest.current = p; setLive(p); };

  const begin = (e: RPE, m: "move" | "rotate") => {
    if (e.button !== 0) return;
    e.stopPropagation();
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    mode.current = m;
    onStart?.();
    const { cx, cy } = center();
    start.current = { px: e.clientX, py: e.clientY, angle: Math.atan2(e.clientY - cy, e.clientX - cx), value };
    set({ ...value });
  };
  const move = (e: RPE) => {
    if (!mode.current || !container.current) return;
    const rect = container.current.getBoundingClientRect();
    const s = start.current;
    if (mode.current === "move") {
      const [dx, dy] = toUnits(e.clientX - s.px, e.clientY - s.py, rect);
      const p = { ...s.value, x: s.value.x + dx, y: s.value.y + dy };
      set(clamp ? clamp(p, rect) : p);
    } else {
      const { cx, cy } = center();
      const a = Math.atan2(e.clientY - cy, e.clientX - cx);
      set({ ...s.value, rotation: Math.round(s.value.rotation + ((a - s.angle) * 180) / Math.PI) });
    }
  };
  const end = () => {
    if (mode.current && latest.current) commit(latest.current);
    mode.current = null;
    latest.current = null;
    setLive(null);
  };

  return { el, live, current: live ?? value, dragging: !!live, begin, move, end };
}
