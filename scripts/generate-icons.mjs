// Generates favicon, PWA icons, apple-touch-icon and the OG image from the
// logo geometry in src/components/brand/geometry.json. Run: npm run icons
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import wawoff2 from "wawoff2";
import opentype from "opentype.js";

import { C, markSvg, darkMark } from "./logo-svg.mjs";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const out = (p) => path.join(root, "public", p);
fs.mkdirSync(out("icons"), { recursive: true });

/** Ink rounded-square tile (radius 23%) with the cream/butter mark. */
const appIcon = ({ maskable = false } = {}) => maskable
  // Full-bleed for maskable: content within the 80% safe zone.
  ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="${C.ink}"/>
      <g transform="translate(13 12) scale(0.62)">${darkMark()}</g></svg>`
  : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="1" y="1" width="62" height="62" rx="15" fill="${C.ink}"/>
      <g transform="translate(9.5 8.5) scale(0.74)">${darkMark()}</g></svg>`;

const png = (svg, size, file) => sharp(Buffer.from(svg), { density: 600 }).resize(size, size).png().toFile(out(file));

// Favicon: the same tile; the mark is solid enough to read at 16px.
const favSvg = appIcon();
fs.writeFileSync(out("favicon.svg"), favSvg);
await png(favSvg, 32, "icons/favicon-32.png");
await png(favSvg, 16, "icons/favicon-16.png");
await png(appIcon(), 180, "icons/apple-touch-icon.png");
await png(appIcon(), 192, "icons/icon-192.png");
await png(appIcon(), 512, "icons/icon-512.png");
await png(appIcon({ maskable: true }), 192, "icons/maskable-192.png");
await png(appIcon({ maskable: true }), 512, "icons/maskable-512.png");
fs.writeFileSync(out("icons/logo-mark.svg"), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${markSvg()}</svg>`);

// OG image: stacked lockup on dotted cream.
const fontFile = (pkg, file) => path.join(root, "node_modules/@fontsource", pkg, "files", file);
const loadFont = async (pkg, file) => {
  const ttf = await wawoff2.decompress(fs.readFileSync(fontFile(pkg, file)));
  return opentype.parse(ttf.buffer.slice(ttf.byteOffset, ttf.byteOffset + ttf.byteLength));
};
const display = await loadFont("bricolage-grotesque", "bricolage-grotesque-latin-800-normal.woff2");
const body = await loadFont("dm-sans", "dm-sans-latin-500-normal.woff2");

const textPath = (font, text, size, cx, y, tracking = 0) => {
  const glyphs = font.stringToGlyphs(text);
  const scale = size / font.unitsPerEm;
  const width = glyphs.reduce((w, gl) => w + gl.advanceWidth * scale + tracking, -tracking);
  let x = cx - width / 2;
  const parts = [];
  const xs = [];
  for (const gl of glyphs) {
    parts.push(gl.getPath(x, y, size).toPathData(2));
    xs.push([x, gl.advanceWidth * scale]);
    x += gl.advanceWidth * scale + tracking;
  }
  return { d: parts.join(""), xs };
};

const W = 1200, H = 630;
const BASE = 445, SIZE = 160;
const word = textPath(display, "l\u0131fol\u0131o", SIZE, W / 2, BASE, -3);
const xTop = BASE - (display.tables.os2.sxHeight / display.unitsPerEm) * SIZE;
const sprout = (x, y) => `<g transform="translate(${x - 23} ${y - 40}) scale(2.3)">
  <path d="M10 17 V9" stroke="${C.ink}" stroke-width="2.4" stroke-linecap="round"/>
  <path d="M10 10 C6 10.5 2.5 8 2 3.5 C6 3.5 9.2 6 10 10 Z" fill="${C.sage}" stroke="${C.ink}" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M10 9 C14 9.5 17.5 7 18 2.5 C14 2.5 10.8 5 10 9 Z" fill="${C.sage}" stroke="${C.ink}" stroke-width="1.8" stroke-linejoin="round"/></g>`;
const iDots = [1, 5].map((i) => { const [x, w] = word.xs[i]; return sprout(x + w / 2, xTop - 6); }).join("");
const tag = textPath(body, "Becoming a better version of yourself.", 34, W / 2, 530);
const og = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs><pattern id="dots" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="8" cy="8" r="1.3" fill="${C.ink}" fill-opacity="0.1"/></pattern></defs>
  <rect width="${W}" height="${H}" fill="${C.cream}"/><rect width="${W}" height="${H}" fill="url(#dots)"/>
  <g transform="translate(${W / 2 - 104} 44) scale(3.25)">${markSvg()}</g>
  <path d="${word.d}" fill="${C.ink}"/>${iDots}
  <path d="${tag.d}" fill="${C.ink}" fill-opacity="0.72"/>
</svg>`;
await sharp(Buffer.from(og)).png().toFile(out("og.png"));
console.log("Icons + OG image written to public/");
