import { LogoMark, type LogoTheme } from "./LogoMark";
import { LogoWordmark } from "./LogoWordmark";
import { TAGLINE } from "@/lib/brand";
import geo from "./geometry.json";

interface Props {
  variant?: "horizontal" | "stacked";
  theme?: LogoTheme;
  /** Wordmark size in px (horizontal) or half the mark size (stacked). */
  size?: number;
  animate?: boolean;
  showTagline?: boolean;
}

/** Horizontal: the icon, then the name. Stacked: icon above the name. */
export function LogoLockup({ variant = "horizontal", theme = "light", size = 40, animate, showTagline = variant === "stacked" }: Props) {
  if (variant === "stacked") {
    return (
      <div className="flex flex-col items-center gap-3 text-center">
        <LogoMark size={size * 2} animate={animate} />
        <LogoWordmark theme={theme} size={size} />
        {showTagline && (
          <p className="font-sans text-sm text-muted" style={theme === "dark" ? { color: geo.colors.cream } : undefined}>
            {TAGLINE}
          </p>
        )}
      </div>
    );
  }
  return (
    <span className="inline-flex items-center" style={{ gap: size * 0.32 }}>
      <LogoMark size={Math.round(size * 1.45)} animate={animate} />
      <LogoWordmark theme={theme} size={size} />
    </span>
  );
}
