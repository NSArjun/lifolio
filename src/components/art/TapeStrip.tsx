import { useId } from "react";
import { TAPES, type TapeId } from "@/lib/presets/charms";
import { cssColor } from "@/lib/theme/colors";

const K = "rgb(var(--onpastel) / 0.55)";

function Pattern({ id, pid, base }: { id: TapeId; pid: string; base: string }) {
  const w = "rgb(var(--paper) / 0.85)";
  switch (id) {
    case "stripes": return <pattern id={pid} width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="10" height="10" fill={base} /><rect width="4" height="10" fill={w} /></pattern>;
    case "dots": return <pattern id={pid} width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill={base} /><circle cx="5" cy="5" r="1.8" fill={w} /></pattern>;
    case "gingham": return <pattern id={pid} width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill={w} /><rect width="6" height="12" fill={base} opacity="0.6" /><rect width="12" height="6" fill={base} opacity="0.6" /></pattern>;
    case "leaves": return <pattern id={pid} width="16" height="14" patternUnits="userSpaceOnUse"><rect width="16" height="14" fill={base} /><path d="M3 10c0-4 3-7 7-7 0 4-3 7-7 7z" fill={w} /><path d="M3 10l5-5" stroke={K} strokeWidth="0.6" /></pattern>;
    case "checker": return <pattern id={pid} width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill={w} /><rect width="5" height="5" fill={base} /><rect x="5" y="5" width="5" height="5" fill={base} /></pattern>;
    case "grid": return <pattern id={pid} width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill={base} /><path d="M8 0H0V8" fill="none" stroke={w} strokeWidth="1" /></pattern>;
    case "waves": return <pattern id={pid} width="16" height="8" patternUnits="userSpaceOnUse"><rect width="16" height="8" fill={base} /><path d="M0 4q4-4 8 0t8 0" fill="none" stroke={w} strokeWidth="1.6" /></pattern>;
    case "hearts": return <pattern id={pid} width="14" height="12" patternUnits="userSpaceOnUse"><rect width="14" height="12" fill={base} /><path d="M7 9C4 7 3 5.5 3.5 4.2 4 3 5.6 2.8 7 4.2 8.4 2.8 10 3 10.5 4.2 11 5.5 10 7 7 9z" fill={w} /></pattern>;
    default: return <pattern id={pid} width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill={base} /><circle cx="2" cy="3" r="0.5" fill={K} /></pattern>;
  }
}

/** Torn-edge zigzag for both short ends. */
const tornPath = (w: number, h: number) => {
  const teeth = 6, step = h / teeth;
  let left = `M4 0`, right = "";
  for (let i = 0; i < teeth; i++) left += ` L${i % 2 ? 4 : 0} ${(i + 0.5) * step} L4 ${(i + 1) * step}`;
  right = ` L${w - 4} ${h}`;
  for (let i = teeth - 1; i >= 0; i--) right += ` L${i % 2 ? w - 4 : w} ${(i + 0.5) * step} L${w - 4} ${i * step}`;
  return `${left}${right} Z`;
};

/** A semi-transparent washi tape strip with torn ends (SVG mask). */
export function TapeStrip({ id, width = 120, height = 28 }: { id: TapeId; width?: number; height?: number }) {
  const uid = useId().replace(/:/g, "");
  const tape = TAPES.find((t) => t.id === id) ?? TAPES[0];
  const base = cssColor(tape.color);
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden style={{ opacity: 0.88 }}>
      <defs>
        <Pattern id={tape.id} pid={`p${uid}`} base={base} />
        <mask id={`m${uid}`}><path d={tornPath(width, height)} fill="white" /></mask>
      </defs>
      <rect width={width} height={height} fill={`url(#p${uid})`} mask={`url(#m${uid})`} />
      <rect width={width} height={height} fill="rgb(var(--paper) / 0.15)" mask={`url(#m${uid})`} />
    </svg>
  );
}
