"use client";
import { useRef, useState } from "react";
import { cssColor } from "@/lib/theme/colors";
import { SUMMIT } from "./geometry";

const K = "rgb(var(--onpastel))";
const S = { stroke: K, strokeWidth: 2.5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const grow = (on: boolean, delay = 0) => ({
  transformBox: "fill-box" as const,
  transformOrigin: "50% 100%",
  transform: on ? "scale(1)" : "scale(0)",
  transition: `transform 600ms cubic-bezier(0.34,1.4,0.64,1) ${delay}ms`,
});

/**
 * The hilltop sprout grows with today's progress:
 * 0% seed → ~50% leaves → 100% a small flower blooms.
 * Drag it: it springs back and drops a leaf.
 */
export function Sprout({ progress, interactive, onLeafDrop }: { progress: number; interactive: boolean; onLeafDrop?: () => void }) {
  const [drag, setDrag] = useState<{ x: number; y: number } | null>(null);
  const [leaves, setLeaves] = useState<number[]>([]);
  const start = useRef<{ x: number; y: number; scale: number } | null>(null);
  const p = Math.max(0, Math.min(1, progress));
  const stem = p >= 0.12;
  const leaves1 = p >= 0.3;
  const leaves2 = p >= 0.6;
  const bloom = p >= 0.999;
  const h = 14 + p * 34;

  const onDown = (e: React.PointerEvent<SVGGElement>) => {
    if (!interactive) return;
    const svg = e.currentTarget.ownerSVGElement;
    const m = svg?.getScreenCTM();
    start.current = { x: e.clientX, y: e.clientY, scale: m ? 1 / m.a : 1 };
    (e.target as Element).setPointerCapture?.(e.pointerId);
    setDrag({ x: 0, y: 0 });
  };
  const onMove = (e: React.PointerEvent) => {
    if (!start.current) return;
    const s = start.current;
    const clamp = (v: number) => Math.max(-40, Math.min(40, v));
    setDrag({ x: clamp((e.clientX - s.x) * s.scale), y: clamp((e.clientY - s.y) * s.scale) });
  };
  const onUp = () => {
    if (!start.current) return;
    const moved = drag && Math.hypot(drag.x, drag.y) > 6;
    start.current = null;
    setDrag(null);
    if (moved && p >= 0.3) {
      setLeaves((l) => [...l, Date.now()]);
      onLeafDrop?.();
    }
  };

  return (
    <g transform={`translate(${SUMMIT.x} ${SUMMIT.y})`}>
      {leaves.map((id) => (
        <g key={id} className="leaf-fall" onAnimationEnd={() => setLeaves((l) => l.filter((x) => x !== id))}>
          <path d="M0 -20 c-10 0 -16 -6 -16 -14 c10 0 16 6 16 14 z" fill={cssColor("sage")} {...S} />
        </g>
      ))}
      <g
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        style={{
          cursor: interactive ? (drag ? "grabbing" : "grab") : undefined,
          transform: `translate(${drag?.x ?? 0}px, ${drag?.y ?? 0}px) rotate(${(drag?.x ?? 0) * 0.4}deg)`,
          transition: drag ? "none" : "transform 600ms cubic-bezier(0.34,1.56,0.64,1)",
          touchAction: "none",
        }}
        role="img"
        aria-label={bloom ? "A flower in full bloom" : stem ? "A growing sprout" : "A seed, waiting"}
      >
        <rect x="-30" y={-h - 24} width="60" height={h + 30} fill="transparent" />
        <ellipse cx="0" cy="2" rx="16" ry="5" fill={cssColor("butter", true)} {...S} />
        {!stem && <ellipse cx="0" cy="-3" rx="6" ry="4.5" fill={cssColor("coral", true)} {...S} />}
        <g style={grow(stem)}>
          <path d={`M0 0 C-2 ${-h * 0.4} 3 ${-h * 0.7} 0 ${-h}`} fill="none" {...S} />
        </g>
        <g style={grow(leaves1, 120)}>
          <path d={`M0 ${-h * 0.45} c-12 1 -19 -6 -19 -15 c11 0 18 6 19 15 z`} fill={cssColor("sage")} {...S} />
          <path d={`M0 ${-h * 0.5} c12 1 19 -6 19 -15 c-11 0 -18 6 -19 15 z`} fill={cssColor("butter")} {...S} />
        </g>
        <g style={grow(leaves2, 220)}>
          <path d={`M0 ${-h * 0.75} c-10 1 -16 -5 -16 -12 c9 0 15 5 16 12 z`} fill={cssColor("sage")} {...S} />
        </g>
        <g style={grow(bloom, 320)}>
          <g transform={`translate(0 ${-h - 6})`}>
            {[0, 72, 144, 216, 288].map((a) => (
              <ellipse key={a} cx="0" cy="-8" rx="6" ry="9" fill={cssColor("bubblegum")} transform={`rotate(${a})`} {...S} />
            ))}
            <circle r="5.5" fill={cssColor("butter")} {...S} />
          </g>
        </g>
      </g>
    </g>
  );
}
