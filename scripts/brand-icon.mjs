// The Lifolio app icon (public/brand/lifolio-icon.png: the glass tile with its
// white spark) as image buffers, shared by the icon scripts.
import path from "node:path";
import sharp from "sharp";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
export const MASTER = path.join(root, "public/brand/lifolio-icon.png");

/** The rounded tile on a transparent background, `size` px square. */
export const tile = (size) => sharp(MASTER).resize(size, size, { kernel: "lanczos3" }).png().toBuffer();

/**
 * A full-bleed square for launchers and platforms that cut their own shape:
 * the tile at `frac` of the width, over a soft blur of its own gradient so
 * the corners it leaves open carry the same colours.
 */
export async function fullBleed(size, frac = 0.8) {
  const inner = await sharp(MASTER).extract({ left: 75, top: 75, width: 341, height: 341 }).resize(size, size).blur(Math.max(1, size * 0.06)).removeAlpha().toBuffer();
  const t = Math.round(size * frac);
  const off = Math.round((size - t) / 2);
  // Feather the tile's edge so it melts into the blurred backdrop.
  const tilePx = await sharp(MASTER).resize(t, t, { kernel: "lanczos3" }).toBuffer();
  const alpha = await sharp(tilePx).extractChannel(3).blur(Math.max(0.5, t * 0.02)).toBuffer();
  // Colour under the soft edge comes from the backdrop, not the tile's empty corners.
  const under = await sharp(inner).extract({ left: off, top: off, width: t, height: t }).toBuffer();
  const rgb = await sharp(under).composite([{ input: tilePx }]).removeAlpha().toBuffer();
  const feathered = await sharp(rgb).joinChannel(alpha).png().toBuffer();
  return sharp(inner).composite([{ input: feathered, left: off, top: off }]).png().toBuffer();
}
