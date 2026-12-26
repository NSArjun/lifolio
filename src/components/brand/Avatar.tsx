"use client";
import clsx from "clsx";
import type { Avatar as AvatarT } from "@/lib/types";
import { useImageURL } from "@/lib/images";
import { cssColor } from "@/lib/theme/colors";

const L = "rgb(var(--onpastel))";

/** Original illustrated avatars — flat shapes, ink outlines. */
const PRESETS: Record<string, { bg: Parameters<typeof cssColor>[0]; art: JSX.Element }> = {
  sprout: { bg: "sage", art: <g stroke={L} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M24 38V22" fill="none" /><path d="M24 26c-6 0-10-4-10-10 6 0 10 4 10 10z" fill={cssColor("butter")} /><path d="M24 23c5 0 9-4 9-9-5 0-9 4-9 9z" fill={cssColor("mint")} /></g> },
  sun: { bg: "butter", art: <g stroke={L} strokeWidth="2.5" strokeLinecap="round"><circle cx="24" cy="24" r="8" fill={cssColor("coral")} />{[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <path key={a} d="M24 10v-3" transform={`rotate(${a} 24 24)`} />)}</g> },
  moon: { bg: "sky", art: <g stroke={L} strokeWidth="2.5" strokeLinejoin="round"><path d="M29 12a12 12 0 1 0 7 20 10 10 0 0 1-7-20z" fill={cssColor("butter")} /><circle cx="14" cy="14" r="1" fill={L} /><circle cx="35" cy="16" r="1" fill={L} /></g> },
  cloud: { bg: "bubblegum", art: <g stroke={L} strokeWidth="2.5" strokeLinejoin="round"><path d="M14 31a6 6 0 0 1 1-12 8 8 0 0 1 15-2 6 6 0 0 1 4 12z" fill="rgb(var(--paper))" /><circle cx="20" cy="25" r="1" fill={L} /><circle cx="27" cy="25" r="1" fill={L} /></g> },
  cat: { bg: "coral", art: <g stroke={L} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round"><path d="M13 34V17l6 5h10l6-5v17c0 3-4 5-11 5s-11-2-11-5z" fill={cssColor("butter")} /><circle cx="20" cy="28" r="1" fill={L} /><circle cx="28" cy="28" r="1" fill={L} /><path d="M23 31h2" /></g> },
  mountain: { bg: "mint", art: <g stroke={L} strokeWidth="2.5" strokeLinejoin="round"><path d="M8 36l11-17 6 8 4-5 11 14z" fill={cssColor("sage")} /><path d="M19 19l3 4.5" /><path d="M29 22V12l6 3-6 2" fill={cssColor("coral")} /></g> },
};

export function Avatar({ avatar, size = 44, className }: { avatar: AvatarT; size?: number; className?: string }) {
  const url = useImageURL(avatar.kind === "upload" ? avatar.imageKey : undefined);
  if (avatar.kind === "upload" && url) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={url} alt="Your avatar" width={size} height={size} className={clsx("rounded-full border-2 border-line object-cover", className)} style={{ width: size, height: size }} />;
  }
  const p = PRESETS[avatar.kind === "preset" ? avatar.id : "sprout"] ?? PRESETS.sprout;
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} className={clsx("rounded-full", className)} role="img" aria-label="Avatar">
      <circle cx="24" cy="24" r="22.5" fill={cssColor(p.bg)} stroke="rgb(var(--line))" strokeWidth="2.5" />
      {p.art}
    </svg>
  );
}

export const AVATAR_PRESET_IDS = Object.keys(PRESETS);
