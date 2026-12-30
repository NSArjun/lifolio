"use client";
import clsx from "clsx";
import { Frame, ImagePlus, Shapes, Smile, Sparkles, StickyNote, Type } from "lucide-react";
import { useRef, useState } from "react";
import type { ColorKey, VisionSurface, WordStyle } from "@/lib/types";
import { COLOR_KEYS } from "@/lib/types";
import { useStore } from "@/store";
import { useUI } from "@/store/ui";
import { saveImage } from "@/lib/images";
import { CHARMS, STICKERS, TAPES } from "@/lib/presets/charms";
import { BG } from "@/lib/theme/colors";
import { Button } from "@/components/ui/Button";
import { TapeStrip } from "@/components/art/TapeStrip";
import { CharmArt } from "@/components/art/CharmArt";
import { StickerArt } from "@/components/art/StickerArt";
import { DECOR, DecorArt } from "@/components/art/DecorArt";
import { VisionPiece } from "./VisionPiece";

type Panel = "word" | "note" | "sticker" | "decor" | "tape" | "charm" | "surface" | null;
const spot = () => ({ x: 20 + Math.random() * 50, y: 15 + Math.random() * 50, rotation: Math.round(Math.random() * 10 - 5), scale: 1 });

const SURFACES: { id: VisionSurface; name: string }[] = [
  { id: "cork", name: "Cork" }, { id: "kraft", name: "Kraft paper" }, { id: "linen", name: "Linen" },
  { id: "grid", name: "Grid paper" }, { id: "chalk", name: "Chalkboard" }, { id: "dotted", name: "Dotted" },
];
const WORD_STYLES: { id: WordStyle; name: string; preview: string }[] = [
  { id: "sticker", name: "Sticker", preview: "rounded-lg border-2 border-line bg-butter px-2 font-display font-extrabold on-pastel" },
  { id: "script", name: "Script", preview: "font-hand text-xl font-bold" },
  { id: "label", name: "Label", preview: "rounded-sm bg-ink px-2 font-display text-xs font-extrabold uppercase tracking-[0.2em] text-cream" },
  { id: "torn", name: "Torn paper", preview: "torn-paper bg-paper px-3 font-journal" },
  { id: "stamp", name: "Stamp", preview: "rounded border-[3px] border-double border-current px-1.5 font-display text-xs font-extrabold uppercase tracking-widest text-coral-deep" },
];

function Swatches({ value, onChange }: { value: ColorKey; onChange: (c: ColorKey) => void }) {
  return (
    <div className="flex gap-1" role="radiogroup" aria-label="Colour">
      {COLOR_KEYS.map((c) => (
        <button key={c} type="button" role="radio" aria-checked={value === c} aria-label={c} onClick={() => onChange(c)}
          className={clsx("h-7 w-7 rounded-full border-2 border-line", BG[c], value === c && "ring-2 ring-line ring-offset-2 ring-offset-paper")} />
      ))}
    </div>
  );
}

/** Free-form board: photos, words in five styles, sticky notes, stickers, decor, washi tape and earned charms, on a surface you pick. */
export function VisionBoard() {
  const items = useStore((s) => s.vision);
  const charms = useStore((s) => s.charms);
  const surface = useStore((s) => s.settings.visionSurface);
  const setSettings = useStore((s) => s.setSettings);
  const addVisionItem = useStore((s) => s.addVisionItem);
  const toast = useUI((s) => s.toast);
  const board = useRef<HTMLDivElement>(null);
  const file = useRef<HTMLInputElement>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [panel, setPanel] = useState<Panel>(null);
  const [word, setWord] = useState("");
  const [note, setNote] = useState("");
  const [style, setStyle] = useState<WordStyle>("sticker");
  const [color, setColor] = useState<ColorKey>("butter");
  const earned = CHARMS.filter((c) => charms[c.id]);
  const dark = surface === "chalk";

  const onFile = async (f?: File) => {
    if (!f) return;
    try {
      const imageKey = await saveImage(f, 900);
      setSelected(addVisionItem({ kind: "photo", imageKey, ...spot() }));
    } catch {
      toast({ message: "That image couldn't be added. Try a JPG or PNG." });
    }
  };
  const add = (v: Parameters<typeof addVisionItem>[0]) => setSelected(addVisionItem(v));
  const toggle = (p: Panel) => setPanel(panel === p ? null : p);
  const tab = (p: Panel, label: string, icon?: React.ReactNode) => (
    <Button size="sm" variant={panel === p ? "ink" : "paper"} icon={icon} aria-expanded={panel === p} onClick={() => toggle(p)}>{label}</Button>
  );

  return (
    <section aria-label="Vision board">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <h2 className="mr-auto font-display text-2xl font-extrabold">Vision board</h2>
        <Button size="sm" variant="sky" icon={<ImagePlus size={16} />} onClick={() => file.current?.click()}>Photo</Button>
        {tab("word", "Words", <Type size={16} />)}
        {tab("note", "Note", <StickyNote size={16} />)}
        {tab("sticker", "Stickers", <Smile size={16} />)}
        {tab("decor", "Decor", <Shapes size={16} />)}
        {tab("tape", "Washi tape")}
        {tab("charm", "Charms", <Sparkles size={16} />)}
        {tab("surface", "Board", <Frame size={16} />)}
        <input ref={file} type="file" accept="image/*" className="hidden" onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ""; }} />
      </div>
      {panel && (
        <div className="mb-3 rounded-2xl border-2 border-line bg-paper p-3 shadow-hard-sm">
          {panel === "word" && (
            <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); if (!word.trim()) return; add({ kind: "word", text: word.trim(), color, variant: style, ...spot() }); setWord(""); }}>
              <div className="flex flex-wrap items-center gap-2">
                <input className="input min-w-0 flex-1" value={word} onChange={(e) => setWord(e.target.value)} placeholder="A word or phrase for your year" aria-label="Word text" autoFocus />
                <Swatches value={color} onChange={setColor} />
                <Button type="submit" size="sm" variant="ink">Stick it</Button>
              </div>
              <div className="flex flex-wrap items-center gap-2" role="radiogroup" aria-label="Word style">
                {WORD_STYLES.map((w) => (
                  <button key={w.id} type="button" role="radio" aria-checked={style === w.id} aria-label={w.name} onClick={() => setStyle(w.id)}
                    className={clsx("grid h-10 place-items-center rounded-xl border-2 px-3", style === w.id ? "border-line bg-butter/40 shadow-hard-xs" : "border-transparent hover:border-line/40")}>
                    <span className={w.preview}>{w.name}</span>
                  </button>
                ))}
              </div>
            </form>
          )}
          {panel === "note" && (
            <form className="flex flex-wrap items-start gap-2" onSubmit={(e) => { e.preventDefault(); if (!note.trim()) return; add({ kind: "note", text: note.trim(), color, ...spot() }); setNote(""); }}>
              <textarea className="input min-h-[4.5rem] min-w-0 flex-1 font-journal text-lg" value={note} onChange={(e) => setNote(e.target.value)} placeholder="A reminder, a promise, a list of three…" aria-label="Sticky note text" autoFocus />
              <div className="flex flex-col gap-2">
                <Swatches value={color} onChange={setColor} />
                <Button type="submit" size="sm" variant="ink">Pin note</Button>
              </div>
            </form>
          )}
          {panel === "sticker" && (
            <div className="flex flex-wrap gap-2">
              {STICKERS.map((st) => (
                <button key={st.id} type="button" aria-label={`Add ${st.name} sticker`} onClick={() => add({ kind: "sticker", ref: st.id, ...spot() })}
                  className="rounded-2xl p-1 hover:-translate-y-0.5 hover:bg-butter/40"><StickerArt id={st.id} size={48} /></button>
              ))}
            </div>
          )}
          {panel === "decor" && (
            <div className="flex flex-wrap items-center gap-3">
              {DECOR.map((d) => (
                <button key={d.id} type="button" aria-label={`Add ${d.name}`} title={d.name} onClick={() => add({ kind: "decor", ref: d.id, ...spot() })}
                  className="grid h-16 place-items-center rounded-2xl px-2 hover:-translate-y-0.5 hover:bg-butter/40"><DecorArt id={d.id} height={44} /></button>
              ))}
            </div>
          )}
          {panel === "tape" && (
            <div className="flex flex-wrap gap-3">
              {TAPES.map((t) => (
                <button key={t.id} type="button" aria-label={`Add ${t.name} tape`} onClick={() => add({ kind: "tape", ref: t.id, ...spot(), rotation: Math.round(Math.random() * 30 - 15) })}
                  className="rounded-lg p-1 hover:-translate-y-0.5 hover:bg-butter/40">
                  <TapeStrip id={t.id} width={90} height={22} />
                </button>
              ))}
            </div>
          )}
          {panel === "charm" && (earned.length ? (
            <div className="flex flex-wrap gap-2">
              {earned.map((c) => (
                <button key={c.id} type="button" aria-label={`Add ${c.name}`} onClick={() => add({ kind: "charm", ref: c.id, ...spot() })}
                  className="rounded-2xl p-1 hover:-translate-y-0.5 hover:bg-butter/40"><CharmArt id={c.id} size={56} /></button>
              ))}
            </div>
          ) : <p className="text-sm text-muted">Charms you earn will show up here, ready to pin.</p>)}
          {panel === "surface" && (
            <div className="flex flex-wrap gap-3" role="radiogroup" aria-label="Board surface">
              {SURFACES.map((b) => (
                <button key={b.id} type="button" role="radio" aria-checked={surface === b.id} onClick={() => setSettings({ visionSurface: b.id })} className="text-center">
                  <span className={clsx(`board-${b.id}`, "block h-14 w-20 rounded-xl border-2 border-line", surface === b.id ? "shadow-hard-sm ring-2 ring-line ring-offset-2 ring-offset-paper" : "opacity-90 hover:opacity-100")} />
                  <span className="mt-1 block text-xs font-bold">{b.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
      <div ref={board} onPointerDown={() => setSelected(null)}
        className={clsx(`board-${surface}`, "relative h-[30rem] overflow-hidden rounded-card border-2 border-line shadow-hard md:h-[36rem]")}>
        {items.map((v) => <VisionPiece key={v.id} item={v} board={board} selected={selected === v.id} onSelect={setSelected} />)}
        {!items.length && (
          <div className="pointer-events-none absolute inset-0 grid place-items-center p-6 text-center">
            <div className={clsx("rounded-2xl px-5 py-4", dark ? "text-cream" : "bg-paper/80")}>
              <p className="font-display text-2xl font-extrabold">Pin what 2027 looks like</p>
              <p className={clsx("mt-1 text-hand text-xl", !dark && "text-muted")}>Photos, words, notes, stickers, a strip of tape. Drag things around until it feels right.</p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
