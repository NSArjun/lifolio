"use client";
import { useId } from "react";
import type { Tracker } from "@/lib/types";
import { cssColor } from "@/lib/theme/colors";
import { AppIcon } from "@/lib/icons";
import { useAnimationLevel } from "@/lib/hooks/useAnimationLevel";
import { dur } from "@/lib/motion";

const DROP = "M12 2.5C12 2.5 4.5 11 4.5 15.5a7.5 7.5 0 0 0 15 0C19.5 11 12 2.5 12 2.5z";

function Drop({ filled, color, onClick, label, index }: { filled: boolean; color: Tracker["color"]; onClick: () => void; label: string; index: number }) {
  const id = useId().replace(/:/g, "");
  const level = useAnimationLevel();
  return (
    <button type="button" onClick={onClick} aria-label={label} aria-pressed={filled} className="transition-transform hover:-translate-y-0.5">
      <svg viewBox="0 0 24 24" width="25" height="29" aria-hidden>
        <defs><clipPath id={`c${id}`}><path d={DROP} /></clipPath></defs>
        <g clipPath={`url(#c${id})`}>
          <rect width="24" height="24" fill="rgb(var(--paper))" />
          {/* Fills from the bottom; the surface wobbles once as it settles. */}
          <g style={{ transform: `translateY(${filled ? 0 : 24}px)`, transition: `transform ${dur(level, 0.42)}s cubic-bezier(0.22,1,0.36,1) ${filled ? index * 0.02 : 0}s` }}>
            <path d="M-6 4 Q0 2 6 4 T18 4 T30 4 V30 H-6 Z" fill={cssColor(color)} className={filled && level !== "off" ? "drop-wobble" : undefined} />
          </g>
        </g>
        <path d={DROP} fill="none" stroke="rgb(var(--line))" strokeWidth="2" strokeLinejoin="round" />
        {filled && <path d="M8.5 14.5a3.5 3.5 0 0 0 2 3" fill="none" stroke="rgb(var(--paper))" strokeWidth="1.6" strokeLinecap="round" opacity="0.8" />}
      </svg>
    </button>
  );
}

/** Tappable icons (droplets for water, the tracker icon otherwise). Tap the last filled one to undo. */
export function Droplets({ tracker, value, onChange }: { tracker: Tracker; value: number; onChange: (v: number) => void }) {
  const count = Math.max(1, Math.min(16, tracker.target ?? tracker.max ?? 8));
  const isWater = tracker.icon === "Droplet" || tracker.icon === "GlassWater" || tracker.icon === "💧";
  const set = (i: number) => onChange(value === i + 1 ? i : i + 1);
  return (
    <div className="flex flex-wrap items-center gap-0.5" role="group" aria-label={`${tracker.name}: ${value} of ${count}`}>
      {Array.from({ length: count }, (_, i) =>
        isWater ? (
          <Drop key={i} index={i} filled={i < value} color={tracker.color} onClick={() => set(i)} label={`${i + 1} ${tracker.unit ?? ""}`.trim()} />
        ) : (
          <button key={i} type="button" onClick={() => set(i)} aria-label={`${i + 1}`} aria-pressed={i < value} className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-line transition-transform hover:-translate-y-0.5" style={{ background: i < value ? cssColor(tracker.color) : "rgb(var(--paper))" }}>
            <AppIcon icon={tracker.icon} size={15} className={i < value ? "text-onpastel" : "text-muted"} />
          </button>
        ),
      )}
      {value > count && <span className="ml-1 text-sm font-bold">+{value - count}</span>}
    </div>
  );
}
