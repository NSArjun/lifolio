"use client";
import clsx from "clsx";
import { Camera, PenLine, Sparkles, Sticker } from "lucide-react";
import { useRef, useState } from "react";
import { useStore } from "@/store";
import { useUI } from "@/store/ui";
import { saveImage } from "@/lib/images";
import { CHARMS, STICKERS, TAPES } from "@/lib/presets/charms";
import { TapeStrip } from "@/components/art/TapeStrip";
import { StickerArt } from "@/components/art/StickerArt";
import { CharmArt } from "@/components/art/CharmArt";
import type { NewScrap } from "./Scrapbook";

type Tray = "tape" | "sticker" | "charm" | null;

/** Buttons to add washi tape, polaroids, stickers, charms, and toggle doodling. */
export function ScrapbookTools({ onAdd, doodling, setDoodling }: { onAdd: (n: NewScrap) => void; doodling: boolean; setDoodling: (v: boolean) => void }) {
  const charms = useStore((s) => s.charms);
  const toast = useUI((s) => s.toast);
  const [tray, setTray] = useState<Tray>(null);
  const file = useRef<HTMLInputElement>(null);
  const earned = CHARMS.filter((c) => charms[c.id]);
  const pill = (on: boolean) => clsx("pill text-xs", on ? "bg-ink text-cream" : "bg-paper");

  const onFile = async (f?: File) => {
    if (!f) return;
    try { onAdd({ kind: "polaroid", imageKey: await saveImage(f, 700), caption: "" }); }
    catch { toast({ message: "That photo couldn't be added. Try a JPG or PNG." }); }
  };

  return (
    <div className="no-print">
      <div className="flex flex-wrap items-center gap-1.5" role="toolbar" aria-label="Scrapbook">
        <button type="button" className={pill(tray === "tape")} onClick={() => setTray(tray === "tape" ? null : "tape")}>Washi tape</button>
        <button type="button" className={pill(false)} onClick={() => file.current?.click()}><Camera size={14} /> Polaroid</button>
        <button type="button" className={pill(tray === "sticker")} onClick={() => setTray(tray === "sticker" ? null : "sticker")}><Sticker size={14} /> Stickers</button>
        <button type="button" className={pill(tray === "charm")} onClick={() => setTray(tray === "charm" ? null : "charm")}><Sparkles size={14} /> Charms</button>
        <button type="button" className={pill(doodling)} aria-pressed={doodling} onClick={() => setDoodling(!doodling)}><PenLine size={14} /> {doodling ? "Done doodling" : "Doodle"}</button>
        <input ref={file} type="file" accept="image/*" className="hidden" onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ""; }} />
      </div>
      {tray && (
        <div className="mt-2 flex flex-wrap gap-2 rounded-2xl border-2 border-line bg-paper p-2.5 shadow-hard-sm">
          {tray === "tape" && TAPES.map((t) => (
            <button key={t.id} type="button" aria-label={`${t.name} tape`} onClick={() => onAdd({ kind: "tape", ref: t.id, rotation: Math.round(Math.random() * 24 - 12) })} className="rounded-lg p-1 hover:bg-butter/40">
              <TapeStrip id={t.id} width={80} height={20} />
            </button>
          ))}
          {tray === "sticker" && STICKERS.map((s) => (
            <button key={s.id} type="button" aria-label={`${s.name} sticker`} onClick={() => onAdd({ kind: "sticker", ref: s.id })} className="rounded-lg p-1 hover:bg-butter/40">
              <StickerArt id={s.id} size={40} />
            </button>
          ))}
          {tray === "charm" && (earned.length ? earned.map((c) => (
            <button key={c.id} type="button" aria-label={c.name} onClick={() => onAdd({ kind: "charm", ref: c.id })} className="rounded-lg p-1 hover:bg-butter/40">
              <CharmArt id={c.id} size={44} />
            </button>
          )) : <p className="px-1 text-sm text-muted">Charms you earn can be stuck on any page.</p>)}
        </div>
      )}
    </div>
  );
}
