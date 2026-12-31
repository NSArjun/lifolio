// Generates the Android launcher icons and splash screens from the app icon
// (public/brand/lifolio-icon.png). Run after `npx cap add android`:
// node scripts/android-assets.mjs
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

import { tile, fullBleed } from "./brand-icon.mjs";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const res = path.join(root, "android/app/src/main/res");
const write = (buf, file) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, buf); };
const circle = (s) => sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}"><circle cx="${s / 2}" cy="${s / 2}" r="${s / 2}"/></svg>`)).png().toBuffer();

// Adaptive icon (API 26+): a full-bleed 108dp layer; launchers show the middle
// 72dp in their own shape, which is where the tile sits.
const DENSITY = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };
for (const [d, k] of Object.entries(DENSITY)) {
  const dir = path.join(res, `mipmap-${d}`);
  write(await fullBleed(108 * k, 0.86), path.join(dir, "ic_launcher_foreground.png"));
  // Legacy square and round icons for older launchers.
  write(await tile(48 * k), path.join(dir, "ic_launcher.png"));
  const r = 48 * k;
  write(await sharp(await fullBleed(r, 0.98)).composite([{ input: await circle(r), blend: "dest-in" }]).png().toBuffer(), path.join(dir, "ic_launcher_round.png"));
}
fs.writeFileSync(path.join(res, "values/ic_launcher_background.xml"),
  `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#FF8F5A</color>\n</resources>\n`);

// Splash: the tile on cream, centred, for every orientation/density Capacitor ships.
const CREAM = "#FBF5E6";
for (const dir of fs.readdirSync(res).filter((d) => d.startsWith("drawable"))) {
  const file = path.join(res, dir, "splash.png");
  if (!fs.existsSync(file)) continue;
  const { width, height } = await sharp(file).metadata();
  const s = Math.round(Math.min(width, height) * 0.3);
  const buf = await sharp({ create: { width, height, channels: 4, background: CREAM } })
    .composite([{ input: await tile(s), left: Math.round((width - s) / 2), top: Math.round((height - s) / 2) }]).png().toBuffer();
  write(buf, file);
}
console.log("Android icons and splash screens written to", path.relative(root, res));
