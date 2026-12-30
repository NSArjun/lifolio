"use client";
import { useId } from "react";
import type { CharmId, CharmMetal } from "@/lib/presets/charms";
import { CHARMS } from "@/lib/presets/charms";
import { cssColor } from "@/lib/theme/colors";
import { COLOR_KEYS } from "@/lib/types";

const K = "rgb(var(--onpastel))";
const P = "rgb(var(--paper))";
const c = cssColor;
const S = { stroke: K, strokeWidth: 2.5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

/**
 * Metal tones, light → dark: highlight, body, shade, edge. Real-world metals,
 * so they're fixed colours rather than theme tokens.
 */
const METALS: Record<CharmMetal | "steel", [string, string, string, string]> = {
  gold: ["#FFF6CF", "#F1C850", "#B98A2A", "#6E5014"],
  silver: ["#FFFFFF", "#C9D0DA", "#8893A0", "#4F5864"],
  rose: ["#FFE7DF", "#EBA690", "#B66C58", "#733F32"],
  bronze: ["#F8DAB0", "#CC8F52", "#8C582A", "#553317"],
  steel: ["#ECEAE6", "#BDB9B2", "#86827B", "#4D4A45"],
};
const METAL_OF = Object.fromEntries(CHARMS.map((x) => [x.id, x.metal])) as Record<CharmId, CharmMetal>;

/** Real enamel is far more saturated than the app's pastels. Fixed colours, like the metals. */
const ENAMEL: Record<(typeof COLOR_KEYS)[number], string> = {
  butter: "#F0BE2E", bubblegum: "#DE6A9F", sky: "#3F7ED3", sage: "#6F9A3F", coral: "#DD573C", mint: "#2CA587",
};

/** Where the jump ring attaches on each illustration (art coordinates, top edge). */
const BAIL: Record<CharmId, [number, number]> = {
  pen: [45, 11], campfire: [32, 11], rainbow: [32, 17], mountain: [40, 7], palette: [32, 9], snail: [30, 21],
  broom: [44, 7], bee: [38, 12], coffee: [28, 22], moon: [44, 11], clover: [32, 14], cake: [32, 7],
};

/** Original illustrations, 64×64, ink outlines. `CharmArt` turns them into raised metal on enamel. */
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
  clover: (
    <g {...S}>
      <path d="M33 34c4 8 4 16-2 24" fill="none" strokeWidth="3" />
      {[0, 90, 180, 270].map((a) => (
        <path key={a} d="M32 32c-9-2-14-8-12-14 2-5 8-6 12-1 4-5 10-4 12 1 2 6-3 12-12 14z" transform={`rotate(${a + 45} 32 32)`} fill={c("sage")} />
      ))}
      <circle cx="32" cy="32" r="3" fill={c("butter")} />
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

/**
 * A charm as a real cut-out enamel charm: the illustration itself is the
 * pendant, cast in polished metal (a thick metal frame around the shape, metal
 * lines between colours), with glossy domed enamel in the cells, a jump ring
 * on top and a soft shadow underneath. Locked charms are a plain steel
 * blank of the same shape with a padlock tag.
 */
export function CharmArt({ id, size = 56, locked = false }: { id: CharmId; size?: number; locked?: boolean }) {
  const uid = useId().replace(/:/g, "");
  const [hi, body, shade, edge] = METALS[locked ? "steel" : METAL_OF[id] ?? "gold"];
  const g = (n: string) => `${n}-${uid}`;
  const metal = `url(#${g("metal")})`;
  const [bx, by] = BAIL[id];
  const big = size > 60;
  const css = `
    .${g("base")} *, .${g("base")} { stroke: ${metal}; fill: ${metal}; }
    .${g("base")} [fill="none"], .${g("base")} [fill="none"] * { fill: none; }
    .${g("enamel")} [stroke="${K}"] { stroke: ${metal}; }
    .${g("enamel")} [fill="${K}"] { fill: ${metal}; }
    ${COLOR_KEYS.map((k) => `.${g("enamel")} [fill="${c(k)}"] { fill: ${ENAMEL[k]}; }`).join("\n")}
    ${COLOR_KEYS.map((k) => `.${g("enamel")} [stroke="${c(k)}"] { stroke: ${ENAMEL[k]}; }`).join("\n")}
    .${g("enamel")} [fill="${P}"] { fill: #FBF7EE; }
  `;
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden
      style={{ filter: `drop-shadow(0 ${big ? 5 : 2}px ${big ? 5 : 2}px rgb(0 0 0 / ${locked ? 0.2 : 0.35}))`, overflow: "visible" }}>
      <defs>
        <style>{css}</style>
        {/* Polished metal: a raking light across the whole piece. */}
        <linearGradient id={g("metal")} gradientUnits="userSpaceOnUse" x1="4" y1="2" x2="60" y2="62">
          <stop offset="0" stopColor={hi} /><stop offset="0.22" stopColor={body} /><stop offset="0.42" stopColor={shade} />
          <stop offset="0.58" stopColor={hi} /><stop offset="0.78" stopColor={body} /><stop offset="1" stopColor={edge} />
        </linearGradient>
        {/* Domed shine: light catches the raised edges of the metal and the glassy enamel. */}
        <filter id={g("shine")} x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceAlpha" stdDeviation="1.6" result="b" />
          <feSpecularLighting in="b" surfaceScale="5" specularConstant="0.8" specularExponent="34" lightingColor="#fff" result="s">
            <feDistantLight azimuth="235" elevation="55" />
          </feSpecularLighting>
          <feComposite in="s" in2="SourceAlpha" operator="in" result="si" />
          <feComposite in="SourceGraphic" in2="si" operator="arithmetic" k1="0" k2="1" k3="0.6" k4="0" />
        </filter>
        {/* The metal blank: the shape grown outwards into a frame, lit, with a darker lower lip. */}
        <filter id={g("plate")} x="-15%" y="-15%" width="130%" height="130%" colorInterpolationFilters="sRGB">
          <feMorphology in="SourceGraphic" operator="dilate" radius="2.3" result="d" />
          <feGaussianBlur in="d" stdDeviation="0.9" result="b" />
          <feSpecularLighting in="b" surfaceScale="3" specularConstant="1" specularExponent="26" lightingColor="#fff" result="s">
            <feDistantLight azimuth="235" elevation="42" />
          </feSpecularLighting>
          <feComposite in="s" in2="d" operator="in" result="si" />
          <feComposite in="d" in2="si" operator="arithmetic" k1="0" k2="1" k3="0.85" k4="0" result="lit" />
          <feOffset in="d" dx="0" dy="1.1" result="o" />
          <feComposite in="o" in2="d" operator="out" result="lip" />
          <feFlood floodColor={edge} floodOpacity="0.95" />
          <feComposite in2="lip" operator="in" result="edge" />
          <feMerge><feMergeNode in="edge" /><feMergeNode in="lit" /></feMerge>
        </filter>
        <filter id={g("rim")} x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceAlpha" stdDeviation="0.8" result="b" />
          <feSpecularLighting in="b" surfaceScale="2.5" specularConstant="1.1" specularExponent="30" lightingColor="#fff" result="s">
            <feDistantLight azimuth="235" elevation="40" />
          </feSpecularLighting>
          <feComposite in="s" in2="SourceAlpha" operator="in" result="si" />
          <feComposite in="SourceGraphic" in2="si" operator="arithmetic" k1="0" k2="1" k3="0.9" k4="0" result="lit" />
          <feOffset in="SourceAlpha" dx="0" dy="0.9" result="o" />
          <feComposite in="SourceAlpha" in2="o" operator="out" result="lip" />
          <feFlood floodColor={edge} floodOpacity="0.9" />
          <feComposite in2="lip" operator="in" result="edge" />
          <feMerge><feMergeNode in="lit" /><feMergeNode in="edge" /></feMerge>
        </filter>
      </defs>
      <g transform="translate(3 7.5) scale(0.9)">
        {/* jump ring and bail */}
        <g filter={`url(#${g("rim")})`}>
          <circle cx={bx} cy={by - 8} r="4.6" fill="none" stroke={metal} strokeWidth="2.6" />
          <rect x={bx - 2.2} y={by - 4.4} width="4.4" height="5.5" rx="1.6" fill={metal} />
        </g>
        {/* metal blank: the shape, thickened into a frame */}
        <g className={g("base")} filter={`url(#${g("plate")})`}>{ART[id]}</g>
        {locked ? (
          <g transform="translate(32 40)">
            <circle r="9.5" fill={edge} opacity="0.35" />
            <path d="M-4.6-1.8v-3a4.6 4.6 0 0 1 9.2 0v3" fill="none" stroke={hi} strokeWidth="2.4" strokeLinecap="round" />
            <rect x="-6.6" y="-2.4" width="13.2" height="10.4" rx="2.4" fill={hi} />
            <circle cx="0" cy="2" r="1.6" fill={edge} />
            <path d="M0 2.6v2.6" stroke={edge} strokeWidth="1.4" strokeLinecap="round" />
          </g>
        ) : (
          /* enamel cells with metal lines, domed and glossy */
          <g className={g("enamel")} filter={`url(#${g("shine")})`}>{ART[id]}</g>
        )}
      </g>
    </svg>
  );
}
