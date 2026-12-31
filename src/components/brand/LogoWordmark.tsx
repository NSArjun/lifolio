import geo from "./geometry.json";
import type { LogoTheme } from "./LogoMark";

/** "lifolio" in a rounded geometric sans with even strokes, in the spirit of Instagram Sans. */
export function LogoWordmark({ theme = "light", className = "", size = 32 }: { theme?: LogoTheme; className?: string; size?: number }) {
  const color = theme === "dark" ? geo.colors.cream : geo.colors.ink;
  const fontSize = size * 1.15;
  return (
    <span
      role="img"
      aria-label="lifolio"
      className={`inline-block whitespace-nowrap font-wordmark font-semibold leading-none ${className}`}
      style={{ color, fontSize, letterSpacing: "-0.015em", paddingBottom: fontSize * 0.06 }}
    >
      <span aria-hidden>lifolio</span>
    </span>
  );
}
