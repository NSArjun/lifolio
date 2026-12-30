import withPWAInit from "next-pwa";
import { readFileSync } from "node:fs";

const { version } = JSON.parse(readFileSync(new URL("./package.json", import.meta.url), "utf8"));

/** `CAPACITOR=1 next build` makes a static export in `out/` for the Android app. */
const mobile = process.env.CAPACITOR === "1";

const withPWA = withPWAInit({
  dest: "public",
  // The app ships its files inside the APK, so it needs no service worker.
  disable: process.env.NODE_ENV === "development" || mobile,
  register: !mobile,
  skipWaiting: true,
  fallbacks: { document: "/offline" },
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // A separate build folder lets a second server or an export run beside `next dev`.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  env: { NEXT_PUBLIC_APP_VERSION: version },
  ...(mobile && { output: "export", trailingSlash: true, images: { unoptimized: true } }),
};

export default withPWA(nextConfig);
