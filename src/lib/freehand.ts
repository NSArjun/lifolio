import { getStroke } from "perfect-freehand";

/** perfect-freehand outline → SVG path data. */
export function strokePath(points: number[][], size = 4): string {
  const outline = getStroke(points, { size, thinning: 0.55, smoothing: 0.6, streamline: 0.5 });
  if (!outline.length) return "";
  const d = outline.reduce<(string | number)[]>(
    (acc, [x0, y0], i, arr) => {
      const [x1, y1] = arr[(i + 1) % arr.length];
      acc.push(x0.toFixed(1), y0.toFixed(1), ((x0 + x1) / 2).toFixed(1), ((y0 + y1) / 2).toFixed(1));
      return acc;
    },
    ["M", ...outline[0].map((n) => n.toFixed(1)), "Q"],
  );
  return `${d.join(" ")} Z`;
}

/** Shift points so the stroke starts at its own bounding box origin. */
export function normaliseStroke(points: number[][]) {
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const minX = Math.min(...xs), minY = Math.min(...ys);
  return {
    minX, minY,
    width: Math.max(...xs) - minX, height: Math.max(...ys) - minY,
    points: points.map(([x, y, p]) => [+(x - minX).toFixed(1), +(y - minY).toFixed(1), p ?? 0.5]),
  };
}
