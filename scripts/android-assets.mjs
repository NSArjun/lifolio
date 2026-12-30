// Generates the Android launcher icons and splash screens from the logo geometry.
// Run after `npx cap add android`: node scripts/android-assets.mjs
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

import { C, markSvg, darkMark } from "./logo-svg.mjs";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const res = path.join(root, "android/app/src/main/res");

const svg = (body, w = 108, h = 108) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${body}</svg>`;
const write = async (s, w, h, file) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  await sharp(Buffer.from(s), { density: 600 }).resize(w, h).png().toFile(file);
};

// Adaptive icon (API 26+): the mark sits inside the 66dp safe zone of a 108dp canvas.
const foreground = svg(`<g transform="translate(29 27.5) scale(0.82)">${darkMark()}</g>`);
// Legacy square and round icons for older launchers.
const legacy = svg(`<rect x="4" y="4" width="100" height="100" rx="24" fill="${C.ink}"/>
  <g transform="translate(22 20) scale(1.02)">${darkMark()}</g>`);
const round = svg(`<circle cx="54" cy="54" r="50" fill="${C.ink}"/>
  <g transform="translate(25 23) scale(0.92)">${darkMark()}</g>`);

const DENSITY = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };
for (const [d, k] of Object.entries(DENSITY)) {
  const dir = path.join(res, `mipmap-${d}`);
  await write(foreground, 108 * k, 108 * k, path.join(dir, "ic_launcher_foreground.png"));
  await write(legacy, 48 * k, 48 * k, path.join(dir, "ic_launcher.png"));
  await write(round, 48 * k, 48 * k, path.join(dir, "ic_launcher_round.png"));
}
fs.writeFileSync(path.join(res, "values/ic_launcher_background.xml"),
  `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">${C.ink}</color>\n</resources>\n`);

// Splash: the mark on cream, centred, for every orientation/density Capacitor ships.
const CREAM = "#FBF5E6";
const splash = (w, h) => {
  const s = Math.min(w, h) * 0.28;
  return svg(`<rect width="${w}" height="${h}" fill="${CREAM}"/><g transform="translate(${(w - s) / 2} ${(h - s) / 2}) scale(${s / 64})">${markSvg()}</g>`, w, h);
};
for (const dir of fs.readdirSync(res).filter((d) => d.startsWith("drawable"))) {
  const file = path.join(res, dir, "splash.png");
  if (!fs.existsSync(file)) continue;
  const { width, height } = await sharp(file).metadata();
  await write(splash(width, height), width, height, file);
}
console.log("Android icons and splash screens written to", path.relative(root, res));
