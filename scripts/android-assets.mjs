// Generates the Android launcher icons and splash screens from the logo geometry.
// Run after `npx cap add android`: node scripts/android-assets.mjs
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const res = path.join(root, "android/app/src/main/res");
const g = JSON.parse(fs.readFileSync(path.join(root, "src/components/brand/geometry.json"), "utf8"));
const C = g.colors;

const mark = (stroke = C.ink) => {
  const f = g.full;
  return `<g fill="none" stroke="${stroke}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">
    <path d="${f.ring}"/><path d="${f.stem}"/><path d="${f.leafLeft}" fill="${C.sage}"/><path d="${f.leafRight}" fill="${C.butter}"/></g>`;
};
const svg = (body, w = 108, h = 108) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${body}</svg>`;
const write = async (s, w, h, file) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  await sharp(Buffer.from(s), { density: 600 }).resize(w, h).png().toFile(file);
};

// Adaptive icon (API 26+): the mark sits inside the 66dp safe zone of a 108dp canvas.
const foreground = svg(`<g transform="translate(26 26) scale(0.875)">${mark()}</g>`);
// Legacy square and round icons for older launchers.
const legacy = svg(`<rect x="6" y="6" width="96" height="96" rx="22" fill="${C.bubblegum}" stroke="${C.ink}" stroke-width="4"/>
  <g transform="translate(22 22) scale(1)">${mark()}</g>`);
const round = svg(`<circle cx="54" cy="54" r="48" fill="${C.bubblegum}" stroke="${C.ink}" stroke-width="4"/>
  <g transform="translate(22 22) scale(1)">${mark()}</g>`);

const DENSITY = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };
for (const [d, k] of Object.entries(DENSITY)) {
  const dir = path.join(res, `mipmap-${d}`);
  await write(foreground, 108 * k, 108 * k, path.join(dir, "ic_launcher_foreground.png"));
  await write(legacy, 48 * k, 48 * k, path.join(dir, "ic_launcher.png"));
  await write(round, 48 * k, 48 * k, path.join(dir, "ic_launcher_round.png"));
}
fs.writeFileSync(path.join(res, "values/ic_launcher_background.xml"),
  `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">${C.bubblegum}</color>\n</resources>\n`);

// Splash: the mark on cream, centred, for every orientation/density Capacitor ships.
const CREAM = "#FBF5E6";
const splash = (w, h) => {
  const s = Math.min(w, h) * 0.28;
  return svg(`<rect width="${w}" height="${h}" fill="${CREAM}"/><g transform="translate(${(w - s) / 2} ${(h - s) / 2}) scale(${s / 64})">${mark()}</g>`, w, h);
};
for (const dir of fs.readdirSync(res).filter((d) => d.startsWith("drawable"))) {
  const file = path.join(res, dir, "splash.png");
  if (!fs.existsSync(file)) continue;
  const { width, height } = await sharp(file).metadata();
  await write(splash(width, height), width, height, file);
}
console.log("Android icons and splash screens written to", path.relative(root, res));
