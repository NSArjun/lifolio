import type { StickerId } from "@/lib/presets/charms";
import { cssColor } from "@/lib/theme/colors";

const K = "rgb(var(--onpastel))";
const P = "rgb(var(--paper))";
const c = cssColor;
const S = { stroke: K, strokeWidth: 3, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

const ART: Record<StickerId, JSX.Element> = {
  star: <path {...S} d="M32 6l7 16 18 2-13 12 4 18-16-9-16 9 4-18L7 24l18-2z" fill={c("butter")} />,
  heart: <path {...S} d="M32 54C14 42 6 32 8 20c2-9 13-13 20-7l4 4 4-4c7-6 18-2 20 7 2 12-6 22-24 34z" fill={c("bubblegum")} />,
  sun: <g {...S}><circle cx="32" cy="32" r="13" fill={c("butter")} />{[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <path key={a} d="M32 12V5" transform={`rotate(${a} 32 32)`} />)}</g>,
  cloud: <path {...S} d="M16 46a10 10 0 0 1 2-20 14 14 0 0 1 26-4 10 10 0 0 1 6 24z" fill={P} />,
  leaf: <g {...S}><path d="M10 54C10 26 26 10 54 10c0 28-16 44-44 44z" fill={c("sage")} /><path d="M10 54L38 26" /></g>,
  flower: <g {...S}>{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="32" cy="17" rx="8" ry="11" fill={c("bubblegum")} transform={`rotate(${a} 32 32)`} />)}<circle cx="32" cy="32" r="7" fill={c("butter")} /></g>,
  check: <g {...S}><circle cx="32" cy="32" r="24" fill={c("mint")} /><path d="M20 33l8 8 16-17" strokeWidth="5" fill="none" /></g>,
  bolt: <path {...S} d="M36 4L12 36h16l-4 24 24-34H32z" fill={c("butter")} />,
  arrow: <path {...S} d="M8 40c10-18 26-24 40-20l-4-8 14 12-16 8 4-7c-12-2-24 4-32 18z" fill={c("coral")} />,
  wow: <g {...S}><path d="M32 4l6 12 13-5-4 13 13 6-12 7 6 12-13-3-3 13-8-10-10 9-1-13-13 1 8-11-11-8 13-3-3-13 12 6z" fill={c("coral")} /><text x="32" y="38" textAnchor="middle" fontFamily="var(--font-display)" fontWeight="800" fontSize="14" fill={K} stroke="none">WOW</text></g>,
  yay: <g {...S}><rect x="6" y="18" width="52" height="28" rx="14" fill={c("sky")} /><text x="32" y="38" textAnchor="middle" fontFamily="var(--font-hand)" fontWeight="700" fontSize="20" fill={K} stroke="none">yay!</text></g>,
  smile: <g {...S}><circle cx="32" cy="32" r="24" fill={c("butter")} /><circle cx="24" cy="27" r="2.5" fill={K} /><circle cx="40" cy="27" r="2.5" fill={K} /><path d="M22 38c5 6 15 6 20 0" fill="none" /></g>,
};

export function StickerArt({ id, size = 56 }: { id: StickerId; size?: number }) {
  return <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden>{ART[id]}</svg>;
}
