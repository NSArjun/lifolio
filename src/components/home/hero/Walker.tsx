import { cssColor } from "@/lib/theme/colors";
import { PATH } from "./geometry";

const K = "rgb(var(--onpastel))";

/**
 * A small figure walking the winding path to the summit (SVG animateMotion,
 * ~36s loop). `jump` adds a little hop at the hilltop. Static when not looping.
 */
export function Walker({ loop, jump }: { loop: boolean; jump: boolean }) {
  const figure = (
    <g transform="translate(-6 -26)">
      <g className={loop ? "hero-bob" : undefined}>
        <path d="M4 24 L5 18 M8 24 L7 18" stroke={K} strokeWidth="2.5" strokeLinecap="round" />
        <rect x="1.5" y="8" width="9" height="11" rx="4.5" fill={cssColor("coral")} stroke={K} strokeWidth="2.2" />
        <circle cx="6" cy="4.5" r="4" fill={cssColor("butter")} stroke={K} strokeWidth="2.2" />
        <path d="M10 10 l4 -4" stroke={K} strokeWidth="2.2" strokeLinecap="round" />
      </g>
    </g>
  );

  if (!loop) return <g transform="translate(742 196)">{figure}</g>;

  return (
    <g opacity="0">
      <animateMotion dur="36s" repeatCount="indefinite" path={PATH} keyPoints="0;1;1" keyTimes="0;0.82;1" calcMode="linear" />
      <animate attributeName="opacity" values="0;1;1;1;0" keyTimes="0;0.04;0.82;0.94;1" dur="36s" repeatCount="indefinite" />
      <g>
        {jump && (
          <animateTransform attributeName="transform" type="translate" dur="36s" repeatCount="indefinite"
            values="0 0;0 0;0 -14;0 0;0 -10;0 0;0 0" keyTimes="0;0.84;0.86;0.88;0.9;0.92;1" />
        )}
        {figure}
      </g>
    </g>
  );
}
