import type { ColorKey, PaletteId } from "@/lib/types";

type RGB = [number, number, number];
export interface Palette {
  id: PaletteId;
  name: string;
  description: string;
  accent: ColorKey;
  colors: Record<ColorKey, { base: RGB; deep: RGB }>;
}

const hex = (h: string): RGB => {
  const n = parseInt(h.replace("#", ""), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const pair = (base: string, deep: string) => ({ base: hex(base), deep: hex(deep) });

export const PALETTES: Palette[] = [
  {
    id: "pastel-pop",
    name: "Pastel Pop",
    description: "Butter, bubblegum and sky. The original.",
    accent: "bubblegum",
    colors: {
      butter: pair("#F7D86B", "#EFC94C"),
      bubblegum: pair("#F4A6C8", "#EE8DB8"),
      sky: pair("#9DBEEB", "#7FA8E3"),
      sage: pair("#A8B97A", "#8FA25E"),
      coral: pair("#F59A7C", "#EF8466"),
      mint: pair("#7CCBB0", "#62B89B"),
    },
  },
  {
    id: "matcha",
    name: "Matcha",
    description: "Tea greens, oat milk and toasted honey.",
    accent: "sage",
    colors: {
      butter: pair("#E8DC96", "#DACA78"),
      bubblegum: pair("#D9C4AA", "#C6B092"),
      sky: pair("#AAC8BE", "#8EB4A8"),
      sage: pair("#9DBA72", "#82A257"),
      coral: pair("#DEAA82", "#CE946A"),
      mint: pair("#8CC496", "#70B07C"),
    },
  },
  {
    id: "sorbet",
    name: "Sorbet",
    description: "Peach, raspberry and lavender scoops.",
    accent: "coral",
    colors: {
      butter: pair("#FFD699", "#FAC478"),
      bubblegum: pair("#FFAAB4", "#FA919E"),
      sky: pair("#BAB0F0", "#A296E8"),
      sage: pair("#BEDE8C", "#A8CE70"),
      coral: pair("#FF9682", "#F8806A"),
      mint: pair("#8CDCC8", "#6ECCB4"),
    },
  },
  {
    id: "ink-paper",
    name: "Ink & Paper",
    description: "Quiet newsprint tints for a calmer page.",
    accent: "butter",
    colors: {
      butter: pair("#ECE2C6", "#DCD0AE"),
      bubblegum: pair("#E6D4D4", "#D2BCBC"),
      sky: pair("#D0D8E2", "#BAC4D2"),
      sage: pair("#D6DCC4", "#C0C8AA"),
      coral: pair("#E8CEC0", "#D8B8A6"),
      mint: pair("#C8E0D6", "#B0D0C2"),
    },
  },
];

export const getPalette = (id: PaletteId) => PALETTES.find((p) => p.id === id) ?? PALETTES[0];

/** Desaturate toward luminance and dim slightly, for dark mode pastels. */
export function desaturate([r, g, b]: RGB, amount = 0.18, dim = 0.94): RGB {
  const l = 0.299 * r + 0.587 * g + 0.114 * b;
  const mix = (c: number) => Math.round((c + (l - c) * amount) * dim);
  return [mix(r), mix(g), mix(b)];
}

export const rgbVar = ([r, g, b]: RGB) => `${r} ${g} ${b}`;
export { hex as hexToRgb };

/** Compute every CSS variable for a palette in a mode. */
export function paletteVars(id: PaletteId, dark: boolean, customAccent?: string): Record<string, string> {
  const p = getPalette(id);
  const out: Record<string, string> = {};
  (Object.keys(p.colors) as ColorKey[]).forEach((k) => {
    const { base, deep } = p.colors[k];
    out[`--${k}`] = rgbVar(dark ? desaturate(base) : base);
    out[`--${k}-deep`] = rgbVar(dark ? desaturate(deep) : deep);
  });
  out["--accent"] = customAccent ? rgbVar(dark ? desaturate(hex(customAccent)) : hex(customAccent)) : out[`--${p.accent}`];
  return out;
}
