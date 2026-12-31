// Generates favicon, PWA icons, apple-touch-icon and the OG image from the
// app icon in public/brand/lifolio-icon.png. Run: npm run icons
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import wawoff2 from "wawoff2";
import opentype from "opentype.js";

import { tile, fullBleed } from "./brand-icon.mjs";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const geo = JSON.parse(fs.readFileSync(path.join(root, "src/components/brand/geometry.json"), "utf8"));
const C = geo.colors;
const out = (p) => path.join(root, "public", p);
fs.mkdirSync(out("icons"), { recursive: true });
const write = async (buf, file) => fs.writeFileSync(out(file), buf);

// Favicons and PWA "any" icons: the rounded tile as drawn.
for (const [size, file] of [[16, "icons/favicon-16.png"], [32, "icons/favicon-32.png"], [192, "icons/icon-192.png"], [512, "icons/icon-512.png"]]) await write(await tile(size), file);
// The in-app logo, at 3x its largest on-screen size.
await sharp(await tile(256)).webp({ quality: 92 }).toFile(out("brand/lifolio-icon-256.webp"));
// Platforms that cut their own shape get a full-bleed square.
await write(await fullBleed(180, 0.86), "icons/apple-touch-icon.png");
await write(await fullBleed(192, 0.8), "icons/maskable-192.png");
await write(await fullBleed(512, 0.8), "icons/maskable-512.png");
// favicon.svg wraps the 32px tile so browsers that prefer SVG get the same image.
const fav64 = (await tile(64)).toString("base64");
fs.writeFileSync(out("favicon.svg"), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><image width="64" height="64" href="data:image/png;base64,${fav64}"/></svg>\n`);
if (fs.existsSync(out("icons/logo-mark.svg"))) fs.unlinkSync(out("icons/logo-mark.svg"));

// OG image: stacked lockup on dotted cream.
const fontFile = (pkg, file) => path.join(root, "node_modules/@fontsource", pkg, "files", file);
const loadFont = async (pkg, file) => {
  const ttf = await wawoff2.decompress(fs.readFileSync(fontFile(pkg, file)));
  return opentype.parse(ttf.buffer.slice(ttf.byteOffset, ttf.byteOffset + ttf.byteLength));
};
const wordFont = await loadFont("quicksand", "quicksand-latin-600-normal.woff2");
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
const word = textPath(wordFont, "lifolio", 140, W / 2, 405, -2);
const tag = textPath(body, "Becoming a better version of yourself.", 34, W / 2, 495);
const og = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs><pattern id="dots" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="8" cy="8" r="1.3" fill="${C.ink}" fill-opacity="0.1"/></pattern></defs>
  <rect width="${W}" height="${H}" fill="${C.cream}"/><rect width="${W}" height="${H}" fill="url(#dots)"/>
  <path d="${word.d}" fill="${C.ink}"/>
  <path d="${tag.d}" fill="${C.ink}" fill-opacity="0.72"/>
</svg>`;
await sharp(Buffer.from(og)).composite([{ input: await tile(200), left: W / 2 - 100, top: 50 }]).png().toFile(out("og.png"));
console.log("Icons + OG image written to public/");
