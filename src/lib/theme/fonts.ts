import localFont from "next/font/local";

export const display = localFont({
  src: [
    { path: "../../../node_modules/@fontsource/bricolage-grotesque/files/bricolage-grotesque-latin-700-normal.woff2", weight: "700" },
    { path: "../../../node_modules/@fontsource/bricolage-grotesque/files/bricolage-grotesque-latin-800-normal.woff2", weight: "800" },
  ],
  variable: "--font-display",
  display: "swap",
});

export const body = localFont({
  src: [
    { path: "../../../node_modules/@fontsource/dm-sans/files/dm-sans-latin-400-normal.woff2", weight: "400" },
    { path: "../../../node_modules/@fontsource/dm-sans/files/dm-sans-latin-500-normal.woff2", weight: "500" },
    { path: "../../../node_modules/@fontsource/dm-sans/files/dm-sans-latin-600-normal.woff2", weight: "600" },
    { path: "../../../node_modules/@fontsource/dm-sans/files/dm-sans-latin-700-normal.woff2", weight: "700" },
  ],
  variable: "--font-body",
  display: "swap",
});

export const hand = localFont({
  src: [
    { path: "../../../node_modules/@fontsource/caveat/files/caveat-latin-500-normal.woff2", weight: "500" },
    { path: "../../../node_modules/@fontsource/caveat/files/caveat-latin-700-normal.woff2", weight: "700" },
  ],
  variable: "--font-hand",
  display: "swap",
});

/** Journal handwriting: slanted like the quotes' Caveat, but built for reading whole paragraphs. */
export const journal = localFont({
  src: [
    { path: "../../../node_modules/@fontsource/kalam/files/kalam-latin-400-normal.woff2", weight: "400" },
    { path: "../../../node_modules/@fontsource/kalam/files/kalam-latin-700-normal.woff2", weight: "700" },
  ],
  variable: "--font-journal",
  display: "swap",
});

/** The "lifolio" wordmark: a rounded geometric sans in the spirit of Instagram Sans. */
export const wordmark = localFont({
  src: [{ path: "../../../node_modules/@fontsource/quicksand/files/quicksand-latin-600-normal.woff2", weight: "600" }],
  variable: "--font-wordmark",
  display: "block",
});
