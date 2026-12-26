"use client";
import clsx from "clsx";
import { ImagePlus, Sparkles, Type } from "lucide-react";
import { useRef, useState } from "react";
import type { ColorKey } from "@/lib/types";
import { COLOR_KEYS } from "@/lib/types";
import { useStore } from "@/store";
import { useUI } from "@/store/ui";
import { saveImage } from "@/lib/images";
import { CHARMS, TAPES } from "@/lib/presets/charms";
import { BG } from "@/lib/theme/colors";
import { Button } from "@/components/ui/Button";
import { TapeStrip } from "@/components/art/TapeStrip";
import { CharmArt } from "@/components/art/CharmArt";
import { VisionPiece } from "./VisionPiece";

type Panel = "word" | "tape" | "charm" | null;
const spot = () => ({ x: 20 + Math.random() * 50, y: 15 + Math.random() * 50, rotation: Math.round(Math.random() * 10 - 5), scale: 1 });

/** Free-form corkboard: photos, word stickers, washi tape and earned charms. */
export function VisionBoard() {
  const items = useStore((s) => s.vision);
  const charms = useStore((s) => s.charms);
  const addVisionItem = useStore((s) => s.addVisionItem);
  const toast = useUI((s) => s.toast);
  const board = useRef<HTMLDivElement>(null);
  const file = useRef<HTMLInputElement>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [panel, setPanel] = useState<Panel>(null);
  const [word, setWord] = useState("");
  const [color, setColor] = useState<ColorKey>("butter");
  const earned = CHARMS.filter((c) => charms[c.id]);

  const onFile = async (f?: File) => {
    if (!f) return;
    try {
      const imageKey = await saveImage(f, 900);
      setSelected(addVisionItem({ kind: "photo", imageKey, ...spot() }));
    } catch {
      toast({ message: "That image couldn't be added. Try a JPG or PNG." });
    }
  };
  const addWord = () => {
    if (!word.trim()) return;
    setSelected(addVisionItem({ kind: "word", text: word.trim(), color, ...spot() }));
    setWord("");
  };
  const toggle = (p: Panel) => setPanel(panel === p ? null : p);

  return (
    <section aria-label="Vision board">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <h2 className="mr-auto font-display text-2xl font-extrabold">Vision board</h2>
        <Button size="sm" variant="sky" icon={<ImagePlus size={16} />} onClick={() => file.current?.click()}>Photo</Button>
        <Button size="sm" variant={panel === "word" ? "ink" : "paper"} icon={<Type size={16} />} onClick={() => toggle("word")}>Words</Button>
        <Button size="sm" variant={panel === "tape" ? "ink" : "paper"} onClick={() => toggle("tape")}>Washi tape</Button>
        <Button size="sm" variant={panel === "charm" ? "ink" : "paper"} icon={<Sparkles size={16} />} onClick={() => toggle("charm")}>Charms</Button>
        <input ref={file} type="file" accept="image/*" className="hidden" onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ""; }} />
      </div>
      {panel && (
        <div className="mb-3 rounded-2xl border-2 border-line bg-paper p-3 shadow-hard-sm">
          {panel === "word" && (
            <form className="flex flex-wrap items-center gap-2" onSubmit={(e) => { e.preventDefault(); addWord(); }}>
              <input className="input min-w-0 flex-1" value={word} onChange={(e) => setWord(e.target.value)} placeholder="A word or phrase for your year" aria-label="Word sticker text" autoFocus />
              <div className="flex gap-1" role="radiogroup" aria-label="Sticker color">
                {COLOR_KEYS.map((c) => (
                  <button key={c} type="button" role="radio" aria-checked={color === c} aria-label={c} onClick={() => setColor(c)}
                    className={clsx("h-7 w-7 rounded-full border-2 border-line", BG[c], color === c && "ring-2 ring-line ring-offset-2 ring-offset-paper")} />
                ))}
              </div>
              <Button type="submit" size="sm" variant="ink">Stick it</Button>
            </form>
          )}
          {panel === "tape" && (
            <div className="flex flex-wrap gap-3">
              {TAPES.map((t) => (
                <button key={t.id} type="button" aria-label={`Add ${t.name} tape`} onClick={() => setSelected(addVisionItem({ kind: "tape", ref: t.id, ...spot(), rotation: Math.round(Math.random() * 30 - 15) }))}
                  className="rounded-lg p-1 hover:-translate-y-0.5 hover:bg-butter/40">
                  <TapeStrip id={t.id} width={90} height={22} />
                </button>
              ))}
            </div>
          )}
          {panel === "charm" && (earned.length ? (
            <div className="flex flex-wrap gap-2">
              {earned.map((c) => (
                <button key={c.id} type="button" aria-label={`Add ${c.name}`} onClick={() => setSelected(addVisionItem({ kind: "charm", ref: c.id, ...spot() }))}
                  className="rounded-2xl p-1 hover:-translate-y-0.5 hover:bg-butter/40"><CharmArt id={c.id} size={52} /></button>
              ))}
            </div>
          ) : <p className="text-sm text-muted">Charms you earn will show up here, ready to pin.</p>)}
        </div>
      )}
      <div ref={board} onPointerDown={() => setSelected(null)}
        className="paper-dotted relative h-[30rem] overflow-hidden rounded-card border-2 border-line bg-butter/25 shadow-hard md:h-[36rem]">
        {items.map((v) => <VisionPiece key={v.id} item={v} board={board} selected={selected === v.id} onSelect={setSelected} />)}
        {!items.length && (
          <div className="pointer-events-none absolute inset-0 grid place-items-center p-6 text-center">
            <div>
              <p className="font-display text-2xl font-extrabold">Pin what 2027 looks like</p>
              <p className="mt-1 text-hand text-xl text-muted">Photos, words, a strip of tape. Drag things around until it feels right.</p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
