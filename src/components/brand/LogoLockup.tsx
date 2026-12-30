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

/**
 * Horizontal: the wordmark sits inside the open bracket of the mark, its base
 * resting on the rising sweep. Stacked: mark with its check above the name.
 */
export function LogoLockup({ variant = "horizontal", theme = "light", size = 40, animate, showTagline = variant === "stacked" }: Props) {
  if (variant === "stacked") {
    return (
      <div className="flex flex-col items-center gap-3 text-center">
        <LogoMark size={size * 2} theme={theme} animate={animate} />
        <LogoWordmark theme={theme} size={size} />
        {showTagline && (
          <p className="font-sans text-sm text-muted" style={theme === "dark" ? { color: geo.colors.cream } : undefined}>
            {TAGLINE}
          </p>
        )}
      </div>
    );
  }
  // The name sits on a line just above the sweep, starting inside the bracket.
  const mark = size * 2.1;
  return (
    <span className="relative inline-flex items-start" style={{ height: mark, paddingRight: size * 0.1 }}>
      <LogoMark size={mark} theme={theme} animate={animate} check={false} />
      <span className="relative" style={{ marginLeft: -mark * 0.665, marginTop: mark * 0.232 }}>
        <LogoWordmark theme={theme} size={size} />
      </span>
    </span>
  );
}
