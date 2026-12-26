import geo from "./geometry.json";
import type { LogoTheme } from "./LogoMark";

/** Tiny two-leaf sage sprout used as the dot of each "i". */
function SproutDot({ stroke }: { stroke: string }) {
  return (
    <svg viewBox="0 0 20 18" aria-hidden className="absolute left-1/2 top-[-0.02em] h-[0.34em] w-[0.38em] -translate-x-1/2">
      <path d="M10 17 V9" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
      <path d="M10 10 C6 10.5 2.5 8 2 3.5 C6 3.5 9.2 6 10 10 Z" fill={geo.colors.sage} stroke={stroke} strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M10 9 C14 9.5 17.5 7 18 2.5 C14 2.5 10.8 5 10 9 Z" fill={geo.colors.sage} stroke={stroke} strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}

function I({ stroke }: { stroke: string }) {
  return (
    <span className="relative inline-block">
      {"\u0131"}
      <SproutDot stroke={stroke} />
    </span>
  );
}

export function LogoWordmark({ theme = "light", className = "", size = 32 }: { theme?: LogoTheme; className?: string; size?: number }) {
  const color = theme === "dark" ? geo.colors.cream : geo.colors.ink;
  return (
    <span
      role="img"
      aria-label="lifolio"
      className={`inline-block font-display font-extrabold leading-none ${className}`}
      style={{ color, fontSize: size, letterSpacing: "-0.02em", paddingTop: size * 0.12 }}
    >
      <span aria-hidden>
        l<I stroke={color} />fol<I stroke={color} />o
      </span>
    </span>
  );
}
