import type { Config } from "tailwindcss";

const v = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    // Replace (not extend) the default palette so stray default-Tailwind colors can't leak in.
    colors: {
      transparent: "transparent",
      current: "currentColor",
      ink: v("ink"),
      cream: v("cream"),
      paper: v("paper"),
      card: v("card"),
      line: v("line"),
      muted: v("muted"),
      butter: { DEFAULT: v("butter"), deep: v("butter-deep") },
      bubblegum: { DEFAULT: v("bubblegum"), deep: v("bubblegum-deep") },
      sky: { DEFAULT: v("sky"), deep: v("sky-deep") },
      sage: { DEFAULT: v("sage"), deep: v("sage-deep") },
      coral: { DEFAULT: v("coral"), deep: v("coral-deep") },
      mint: { DEFAULT: v("mint"), deep: v("mint-deep") },
      accent: v("accent"),
      onpastel: v("onpastel"),
      rail: v("rail"),
      night: v("night"),
      onrail: v("onrail"),
    },
    fontFamily: {
      display: ["var(--font-display)", "system-ui", "sans-serif"],
      sans: ["var(--font-body)", "system-ui", "sans-serif"],
      hand: ["var(--font-hand)", "cursive"],
      journal: ["var(--font-journal)", "var(--font-hand)", "cursive"],
      wordmark: ["var(--font-wordmark)", "cursive"],
    },
    extend: {
      borderRadius: { card: "22px", rail: "28px" },
      boxShadow: {
        hard: "4px 4px 0 rgb(var(--shadow))",
        "hard-lg": "6px 6px 0 rgb(var(--shadow))",
        "hard-sm": "2px 2px 0 rgb(var(--shadow))",
        "hard-xs": "1px 1px 0 rgb(var(--shadow))",
        none: "0 0 0 rgb(var(--shadow))",
      },
      borderColor: { DEFAULT: v("line") },
      fontSize: {
        giant: ["clamp(5rem, 9vw, 7.5rem)", { lineHeight: "0.85", letterSpacing: "-0.04em" }],
        title: ["clamp(2.25rem, 4vw, 3.5rem)", { lineHeight: "1", letterSpacing: "-0.02em" }],
      },
    },
  },
  plugins: [],
};
export default config;
