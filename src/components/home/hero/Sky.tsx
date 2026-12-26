"use client";
import type { TimeOfDay } from "@/lib/date";
import { cssColor, LINE } from "@/lib/theme/colors";
import { SKY } from "./geometry";

const K = "rgb(var(--onpastel))";

function Sun({ x, y, color, loop, steam }: { x: number; y: number; color: "butter" | "coral"; loop: boolean; steam: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className={loop ? "hero-spin" : undefined}>
        {Array.from({ length: 10 }, (_, i) => (
          <path key={i} d="M0 -46 L0 -58" stroke={K} strokeWidth="3" strokeLinecap="round" transform={`rotate(${i * 36})`} />
        ))}
      </g>
      <circle r="34" fill={cssColor(color)} stroke={K} strokeWidth="2.5" />
      <path d="M-14 -12 a18 18 0 0 1 16 -8" fill="none" stroke="rgb(var(--paper))" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
      {steam && (
        <g className={loop ? "hero-steam" : undefined}>
          <path d="M-8 -70 c-6 -8 6 -12 0 -20 M8 -72 c-6 -8 6 -12 0 -20" fill="none" stroke={K} strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}
    </g>
  );
}

function Cloud({ x, y, s, loop, i }: { x: number; y: number; s: number; loop: boolean; i: number }) {
  return (
    <g className={loop ? "hero-drift" : undefined} style={{ animationDuration: `${30 + i * 6}s`, animationDelay: `${-i * 7}s` }}>
      <path
        transform={`translate(${x} ${y}) scale(${s})`}
        d="M-40 14 a16 16 0 0 1 4 -30 a22 22 0 0 1 40 -6 a16 16 0 0 1 30 10 a14 14 0 0 1 -2 26 z"
        fill="rgb(var(--paper))"
        stroke={LINE}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
    </g>
  );
}

function Moon({ loop, nightcap }: { loop: boolean; nightcap: boolean }) {
  const { x, y } = SKY.moon;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M8 -30 a30 30 0 1 0 22 46 a24 24 0 0 1 -22 -46 z" fill={cssColor("butter")} stroke={K} strokeWidth="2.5" strokeLinejoin="round" />
      {nightcap && (
        <g className={loop ? "hero-nod" : undefined}>
          <path d="M-22 -22 C-14 -44 10 -50 26 -40 L6 -18 Z" fill={cssColor("sky")} stroke={K} strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="30" cy="-40" r="6" fill="rgb(var(--paper))" stroke={K} strokeWidth="2.5" />
          <path d="M-14 4 q4 4 8 0 M-2 12 q4 4 8 0" fill="none" stroke={K} strokeWidth="2.2" strokeLinecap="round" />
        </g>
      )}
    </g>
  );
}

/** Sun / clouds / moon & stars by time of day. */
export function Sky({ tod, loop, nightcap, steam }: { tod: TimeOfDay; loop: boolean; nightcap: boolean; steam: boolean }) {
  if (tod === "night") {
    return (
      <g>
        {SKY.stars.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 3 : 2} fill="rgb(var(--star))" className={loop ? "hero-twinkle" : undefined}
            style={{ animationDuration: `${3 + (i % 4)}s`, animationDelay: `${i * 0.4}s` }} />
        ))}
        <Moon loop={loop} nightcap={nightcap} />
      </g>
    );
  }
  const sun = SKY.sun[tod];
  return (
    <g>
      <g className={tod === "morning" && loop ? "hero-rise" : undefined}>
        <Sun x={sun.x} y={sun.y} color={tod === "evening" ? "coral" : "butter"} loop={loop} steam={steam} />
      </g>
      {tod !== "evening" && SKY.clouds.slice(0, tod === "afternoon" ? 3 : 1).map((c, i) => <Cloud key={i} {...c} loop={loop} i={i} />)}
    </g>
  );
}
