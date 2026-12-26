// Usage: node scripts/screenshot.mjs <baseUrl> <outDir> [--demo] [--dark] [--mobile] route1 route2 ...
// Captures full-page screenshots with system Chrome (playwright-core).
import { chromium } from "playwright-core";
import fs from "node:fs";
import path from "node:path";

const [base, outDir, ...rest] = process.argv.slice(2);
const flags = new Set(rest.filter((a) => a.startsWith("--")));
const routes = rest.filter((a) => !a.startsWith("--"));
fs.mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true });
const mobile = flags.has("--mobile");
const ctx = await browser.newContext({
  viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 960 },
  deviceScaleFactor: mobile ? 2 : 1,
  colorScheme: flags.has("--dark") ? "dark" : "light",
  reducedMotion: flags.has("--motion") ? "no-preference" : "reduce",
});
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));

if (flags.has("--demo")) {
  await page.goto(`${base}/onboarding`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Load demo data" }).click();
  await page.waitForURL(`${base}/`);
  if (flags.has("--dark")) {
    await page.evaluate(() => {
      const raw = JSON.parse(localStorage.getItem("lifolio-store"));
      raw.state.settings.theme = "dark";
      localStorage.setItem("lifolio-store", JSON.stringify(raw));
    });
  }
}
for (const r of routes) {
  await page.goto(`${base}${r}`, { waitUntil: "networkidle" });
  await page.waitForTimeout(900);
  const name = (r === "/" ? "home" : r.replace(/^\//, "").replace(/\//g, "-")) + (mobile ? "-mobile" : "") + (flags.has("--dark") ? "-dark" : "");
  await page.screenshot({ path: path.join(outDir, `${name}.png`), fullPage: !flags.has("--fold") });
  console.log("shot", name);
}
if (errors.length) console.log("ERRORS:\n" + [...new Set(errors)].join("\n"));
await browser.close();
