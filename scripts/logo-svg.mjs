// The Lifolio mark as an SVG fragment, shared by the icon scripts: a bold
// planner page drawn as an open bracket with ring tabs, whose base sweeps up
// to the right, holding a check. Geometry: src/components/brand/geometry.json
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
export const geo = JSON.parse(fs.readFileSync(path.join(root, "src/components/brand/geometry.json"), "utf8"));
export const C = geo.colors;

/** @param {{ fill?: string, check?: string | null }} o */
export function markSvg({ fill = C.ink, check = fill } = {}) {
  const m = geo.mark;
  const rings = m.rings.map((r) => `<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" rx="${r.w / 2}"/>`).join("");
  return `<path d="${m.body}" fill="${fill}"/><g fill="${fill}">${rings}</g>` +
    (check ? `<path d="${m.check}" fill="none" stroke="${check}" stroke-width="${m.checkStroke}" stroke-linecap="round" stroke-linejoin="round"/>` : "");
}

/** The mark on the ink app tile: cream bracket, butter check. */
export const darkMark = () => markSvg({ fill: C.cream, check: C.butter });
