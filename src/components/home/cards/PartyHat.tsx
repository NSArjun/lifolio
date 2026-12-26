"use client";
import { useEffect } from "react";
import { cssColor } from "@/lib/theme/colors";
import { unlockWithToast } from "@/lib/eggs";

const K = "rgb(var(--onpastel))";

/** Worn by the Date card's day number on your birthday. */
export function PartyHat() {
  useEffect(() => { unlockWithToast("cake"); }, []);
  return (
    <svg viewBox="0 0 60 64" width="56" height="60" aria-label="Party hat" role="img" className="absolute -top-10 left-2 -rotate-12">
      <path d="M30 4 L52 58 H8 Z" fill={cssColor("bubblegum")} stroke={K} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M20 30 L40 34 M14 46 L46 50" stroke={cssColor("butter")} strokeWidth="5" />
      <path d="M30 4 L52 58 H8 Z" fill="none" stroke={K} strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx="30" cy="5" r="5" fill={cssColor("sky")} stroke={K} strokeWidth="2.5" />
    </svg>
  );
}
