import withPWAInit from "next-pwa";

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
  ...(mobile && { output: "export", trailingSlash: true, images: { unoptimized: true } }),
};

export default withPWA(nextConfig);
