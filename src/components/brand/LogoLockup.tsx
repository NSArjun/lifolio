import { LogoMark, type LogoTheme } from "./LogoMark";
import { LogoWordmark } from "./LogoWordmark";
import { TAGLINE } from "@/lib/brand";
import geo from "./geometry.json";

interface Props {
  variant?: "horizontal" | "stacked";
  theme?: LogoTheme;
  size?: number;
  animate?: boolean;
  showTagline?: boolean;
}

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
  return (
    <div className="flex items-center gap-2.5">
      <LogoMark size={size} theme={theme} animate={animate} />
      <LogoWordmark theme={theme} size={size * 0.72} />
    </div>
  );
}
