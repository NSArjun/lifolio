import type { CharmId } from "@/lib/presets/charms";
import { cssColor } from "@/lib/theme/colors";

const K = "rgb(var(--onpastel))";
const P = "rgb(var(--paper))";
const c = cssColor;
const S = { stroke: K, strokeWidth: 2.5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

/** Original flat charm illustrations, 64×64, ink outlines. */
const ART: Record<CharmId, JSX.Element> = {
  pen: (
    <g {...S}>
      <path d="M40 8l16 16-22 22-12 2 2-12z" fill={c("sky")} />
      <path d="M22 36l-8 8 6 6 8-8" fill={c("butter")} />
      <path d="M14 44l-6 12 12-6" fill={K} />
      <path d="M34 22l8 8" />
    </g>
  ),
  campfire: (
    <g {...S}>
      <path d="M12 52l40-10M12 42l40 10" strokeWidth="5" stroke={K} />
      <path d="M12 52l40-10M12 42l40 10" strokeWidth="2" stroke={c("coral", true)} />
      <path d="M32 10c8 10 14 16 12 26a12 12 0 0 1-24 0c0-6 4-8 6-12 2 4 4 6 6 6-2-6 0-14 0-20z" fill={c("coral")} />
      <path d="M32 26c4 4 6 8 5 11a5 5 0 0 1-10 0c0-4 3-6 5-11z" fill={c("butter")} />
    </g>
  ),
  rainbow: (
    <g {...S} fill="none">
      <path d="M8 46a24 24 0 0 1 48 0" stroke={K} strokeWidth="11" />
      <path d="M8 46a24 24 0 0 1 48 0" stroke={c("coral")} strokeWidth="6" />
      <path d="M15 46a17 17 0 0 1 34 0" stroke={c("butter")} strokeWidth="6" />
      <path d="M21 46a11 11 0 0 1 22 0" stroke={c("sky")} strokeWidth="6" />
      <path d="M4 48a6 6 0 0 1 10-6 5 5 0 0 1 6 6z M44 48a6 6 0 0 1 10-6 5 5 0 0 1 6 6z" fill={P} stroke={K} strokeWidth="2.5" />
    </g>
  ),
  mountain: (
    <g {...S}>
      <path d="M4 54l20-32 8 10 8-12 20 34z" fill={c("sage")} />
      <path d="M20 28l4-6 4 5-4 3z" fill={P} />
      <path d="M40 20V6l12 5-12 4" fill={c("bubblegum")} />
    </g>
  ),
  palette: (
    <g {...S}>
      <path d="M32 8C16 8 6 20 6 32s10 24 22 24c6 0 6-6 3-9s-1-8 5-8h8c8 0 14-5 14-12C58 16 46 8 32 8z" fill={c("butter")} />
      <circle cx="20" cy="26" r="4" fill={c("coral")} />
      <circle cx="32" cy="18" r="4" fill={c("sky")} />
      <circle cx="44" cy="24" r="4" fill={c("mint")} />
      <circle cx="18" cy="40" r="4" fill={c("bubblegum")} />
    </g>
  ),
  snail: (
    <g {...S}>
      <path d="M6 50h44c6 0 8-4 8-8V34" fill="none" />
      <path d="M6 50c0-4 4-6 10-6" fill="none" />
      <circle cx="30" cy="34" r="14" fill={c("bubblegum")} />
      <path d="M30 34m-8 0a8 8 0 1 1 8 8a4 4 0 1 1 0-8" fill="none" />
      <path d="M52 34l-2-10M58 34l2-10" />
      <circle cx="50" cy="23" r="2" fill={K} />
      <circle cx="60" cy="23" r="2" fill={K} />
    </g>
  ),
  broom: (
    <g {...S}>
      <path d="M44 6L30 34" strokeWidth="4" stroke={K} />
      <path d="M44 6L30 34" strokeWidth="1.5" stroke={c("butter", true)} />
      <path d="M24 32l12 6-6 18-20-10z" fill={c("butter")} />
      <path d="M17 49l5-12M22 52l6-13M27 54l5-14" />
      <path d="M24 32l12 6" strokeWidth="4" stroke={c("coral")} />
    </g>
  ),
  bee: (
    <g {...S}>
      <ellipse cx="24" cy="20" rx="9" ry="7" fill={P} opacity="0.95" transform="rotate(-25 24 20)" />
      <ellipse cx="38" cy="18" rx="9" ry="7" fill={P} opacity="0.95" transform="rotate(20 38 18)" />
      <ellipse cx="32" cy="38" rx="18" ry="13" fill={c("butter")} />
      <path d="M26 26v24M36 25v26" strokeWidth="5" stroke={K} />
      <circle cx="46" cy="34" r="2" fill={K} />
      <path d="M14 40l-6 2" />
    </g>
  ),
  coffee: (
    <g {...S}>
      <path d="M26 6c-3 4 3 6 0 10M34 6c-3 4 3 6 0 10" fill="none" />
      <path d="M12 22h32v18a14 14 0 0 1-14 14h-4a14 14 0 0 1-14-14z" fill={c("coral")} />
      <path d="M44 28h4a6 6 0 0 1 0 12h-5" fill="none" />
      <path d="M8 56h40" />
      <path d="M22 34c2-3 6-3 6 0s4 3 6 0" fill="none" stroke={K} />
    </g>
  ),
  moon: (
    <g {...S}>
      <path d="M40 14a20 20 0 1 0 14 30 17 17 0 0 1-14-30z" fill={c("butter")} />
      <path d="M22 18c4-10 18-12 24-6l-6 4z" fill={c("sky")} />
      <circle cx="47" cy="10" r="3.5" fill={P} />
      <path d="M28 36q2 2 4 0M20 34q2 2 4 0" fill="none" />
    </g>
  ),
  cake: (
    <g {...S}>
      <path d="M10 36h44v18H10z" fill={c("bubblegum")} />
      <path d="M10 42c4 4 7 4 11 0s7-4 11 0 7 4 11 0 7-4 11 0" fill="none" />
      <path d="M16 26h32v10H16z" fill={P} />
      <path d="M32 26V16" />
      <path d="M32 6c3 3 3 6 0 8-3-2-3-5 0-8z" fill={c("butter")} />
    </g>
  ),
};

export function CharmArt({ id, size = 56, locked = false }: { id: CharmId; size?: number; locked?: boolean }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden style={locked ? { filter: "grayscale(1) brightness(0)", opacity: 0.18 } : undefined}>
      {ART[id]}
    </svg>
  );
}
