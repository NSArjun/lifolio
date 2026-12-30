"use client";
import { useEffect, useState, type RefObject } from "react";

export const NOTCH = { half: 46, depth: 36, radius: 24 } as const;

/**
 * A rounded bar of size W×H whose top edge dips into a smooth notch centred
 * at `cx`, so a raised bubble can sit in it. Bottom corners stay round; a top
 * corner tightens when the notch runs into it.
 */
export function notchPath(W: number, H: number, cx: number | null, { half: h, depth: D, radius: R }: { half: number; depth: number; radius: number } = NOTCH): string {
  if (W <= 0) return "";
  if (cx === null) return `M${R} 0 L${W - R} 0 Q${W} 0 ${W} ${R} L${W} ${H - R} Q${W} ${H} ${W - R} ${H} L${R} ${H} Q0 ${H} 0 ${H - R} L0 ${R} Q0 0 ${R} 0 Z`;
  const L = cx - h;
  const Rt = cx + h;
  const tl = Math.max(0, Math.min(R, L));
  const tr = Math.max(0, Math.min(R, W - Rt));
  const f = (n: number) => n.toFixed(2);
  return [
    `M0 ${f(tl)}`, `Q0 0 ${f(tl)} 0`, `L${f(L)} 0`,
    `C${f(cx - h * 0.55)} 0 ${f(cx - h * 0.62)} ${D} ${f(cx)} ${D}`,
    `C${f(cx + h * 0.62)} ${D} ${f(cx + h * 0.55)} 0 ${f(Rt)} 0`,
    `L${f(W - tr)} 0`, `Q${W} 0 ${W} ${f(tr)}`,
    `L${W} ${H - R}`, `Q${W} ${H} ${W - R} ${H}`, `L${R} ${H}`, `Q0 ${H} 0 ${H - R}`, "Z",
  ].join(" ");
}

/** Width and height of an element, kept current with a ResizeObserver. */
export function useSize(ref: RefObject<HTMLElement>): { w: number; h: number } {
  const [size, setSize] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return size;
}

/** Shared SVG defs: the bar's black finish (soft top sheen + fine grain). */
export function BarDefs({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={`${id}-sheen`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity="0.06" />
        <stop offset="0.45" stopColor="#fff" stopOpacity="0.03" />
        <stop offset="1" stopColor="#000" stopOpacity="0.35" />
      </linearGradient>
      <filter id={`${id}-grain`} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" result="n" />
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.05 0" result="g" />
        <feComposite in="g" in2="SourceGraphic" operator="in" result="gi" />
        <feMerge><feMergeNode in="SourceGraphic" /><feMergeNode in="gi" /></feMerge>
      </filter>
    </defs>
  );
}
