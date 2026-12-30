import { cssColor } from "@/lib/theme/colors";

const K = "rgb(var(--onpastel))";
const P = "rgb(var(--paper))";
const c = cssColor;
const S = { stroke: K, strokeWidth: 2.5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

export const DECOR = [
  { id: "pin", name: "Pushpin" },
  { id: "clip", name: "Paper clip" },
  { id: "ticket", name: "Ticket" },
  { id: "postage", name: "Postage stamp" },
  { id: "leaf", name: "Pressed leaf" },
  { id: "arrow", name: "Doodle arrow" },
  { id: "sparkle", name: "Sparkle" },
  { id: "circle", name: "Hand-drawn ring" },
] as const;
export type DecorId = (typeof DECOR)[number]["id"];

/** Board decor, original art in the app's ink-outline style. Each has its own aspect ratio. */
const ART: Record<DecorId, { w: number; h: number; el: JSX.Element }> = {
  pin: {
    w: 40, h: 48,
    el: (
      <g {...S}>
        <path d="M20 30v14" strokeWidth="2" />
        <ellipse cx="20" cy="31" rx="10" ry="3.5" fill={c("coral", true)} />
        <path d="M13 12h14l-2 16H15z" fill={c("coral")} />
        <ellipse cx="20" cy="11" rx="11" ry="6" fill={c("coral")} />
        <ellipse cx="16" cy="9.5" rx="3.5" ry="1.8" fill={P} stroke="none" opacity="0.8" />
      </g>
    ),
  },
  clip: {
    w: 28, h: 64,
    el: (
      <g fill="none" stroke="#8E959E" strokeWidth="3.2" strokeLinecap="round">
        <path d="M9 22V50a5 5 0 0 0 10 0V14a8 8 0 0 0-16 0v40a11 11 0 0 0 22 0V22" />
        <path d="M9 22V50a5 5 0 0 0 10 0V14a8 8 0 0 0-16 0v40a11 11 0 0 0 22 0V22" stroke="#E6E9ED" strokeWidth="1.2" />
      </g>
    ),
  },
  ticket: {
    w: 120, h: 56,
    el: (
      <g {...S}>
        <path d="M6 6h108v14a8 8 0 0 0 0 16v14H6V36a8 8 0 0 0 0-16z" fill={c("butter")} />
        <path d="M88 8v40" strokeDasharray="3 4" strokeWidth="2" />
        <text x="47" y="26" textAnchor="middle" fontFamily="var(--font-display)" fontWeight="800" fontSize="13" fill={K} stroke="none">ADMIT ONE</text>
        <text x="47" y="42" textAnchor="middle" fontFamily="var(--font-hand)" fontWeight="700" fontSize="14" fill={K} stroke="none">to my best year</text>
        <text x="101" y="32" textAnchor="middle" fontFamily="var(--font-display)" fontWeight="800" fontSize="10" fill={K} stroke="none" transform="rotate(-90 101 30)">No. 2027</text>
      </g>
    ),
  },
  postage: {
    w: 64, h: 76,
    el: (
      <g {...S}>
        <path d="M4 4h56v68H4z" fill={P} strokeDasharray="0.1 5.9" strokeWidth="5" />
        <rect x="10" y="10" width="44" height="56" fill={c("sky")} />
        <circle cx="32" cy="32" r="10" fill={c("butter")} />
        <path d="M10 56l14-14 10 10 8-8 12 12v10H10z" fill={c("sage")} />
        <text x="50" y="62" textAnchor="end" fontFamily="var(--font-display)" fontWeight="800" fontSize="9" fill={K} stroke="none">₹27</text>
      </g>
    ),
  },
  leaf: {
    w: 56, h: 72,
    el: (
      <g {...S}>
        <path d="M28 68V28" />
        <path d="M28 8C12 20 10 40 28 54 46 40 44 20 28 8z" fill={c("sage")} />
        <path d="M28 20l-8 8M28 30l-10 9M28 40l-8 7M28 24l8 7M28 34l10 8" strokeWidth="1.6" />
      </g>
    ),
  },
  arrow: {
    w: 110, h: 50,
    el: (
      <g {...S} fill="none" strokeWidth="3">
        <path d="M6 36c14-22 40-30 62-18 8 4 4 14-4 10s-2-14 8-16c10-2 20 2 28 8" />
        <path d="M90 14l12 7-12 7" />
      </g>
    ),
  },
  sparkle: {
    w: 56, h: 56,
    el: (
      <g {...S}>
        <path d="M28 4c2 14 10 22 24 24-14 2-22 10-24 24-2-14-10-22-24-24 14-2 22-10 24-24z" fill={c("butter")} />
        <path d="M46 6c.6 4 3 6.4 7 7-4 .6-6.4 3-7 7-.6-4-3-6.4-7-7 4-.6 6.4-3 7-7z" fill={c("bubblegum")} strokeWidth="2" />
      </g>
    ),
  },
  circle: {
    w: 120, h: 80,
    el: <path d="M70 8C36 4 6 18 8 40s34 34 62 32 44-14 42-34C110 18 84 6 54 12" fill="none" stroke={c("coral", true)} strokeWidth="4" strokeLinecap="round" />,
  },
};

export function DecorArt({ id, height = 56 }: { id: DecorId; height?: number }) {
  const a = ART[id] ?? ART.sparkle;
  return (
    <svg viewBox={`0 0 ${a.w} ${a.h}`} height={height} width={(height * a.w) / a.h} aria-hidden style={{ overflow: "visible", filter: "drop-shadow(1px 2px 1.5px rgb(0 0 0 / 0.22))" }}>
      {a.el}
    </svg>
  );
}
