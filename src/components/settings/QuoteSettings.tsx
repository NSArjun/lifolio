"use client";
import clsx from "clsx";
import { Heart, Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { useStore } from "@/store";
import { toastDeleted } from "@/store/ui";
import { BUILTIN_QUOTES } from "@/lib/presets/quotes";
import type { QuoteSource } from "@/lib/types";
import { Button } from "@/components/ui/Button";
import { Segmented } from "@/components/ui/Controls";
import { Section } from "./Section";

const SOURCES: { id: QuoteSource; label: string }[] = [
  { id: "lifolio", label: "Lifolio originals" }, { id: "classic", label: "Classics" }, { id: "mine", label: "Mine" }, { id: "favorites", label: "Favourites only" },
];

export function QuoteSettings() {
  const s = useStore();
  const [text, setText] = useState("");
  const [author, setAuthor] = useState("");
  const [view, setView] = useState<"mine" | "lifolio" | "classic">("mine");
  const list = useMemo(() => (view === "mine" ? s.quotes : BUILTIN_QUOTES.filter((q) => q.source === view)), [view, s.quotes]);
  const sources = s.settings.quoteSources;

  return (
    <Section id="quotes" title="Quotes" description="The hero rotates through these. Add your own lines, heart the ones that land." deco={{ variant: "blob", color: "sage" }}>
      <div>
        <span className="label">Sources</span>
        <div className="flex flex-wrap gap-2">
          {SOURCES.map((src) => {
            const on = sources.includes(src.id);
            return (
              <button key={src.id} type="button" aria-pressed={on} className={clsx("pill", on ? "bg-ink text-cream" : "bg-paper")} onClick={() => s.setSettings({ quoteSources: on ? sources.filter((x) => x !== src.id) : [...sources, src.id] })}>
                {on ? "✓ " : ""}{src.label}
              </button>
            );
          })}
        </div>
      </div>
      <label className="flex items-center gap-3">
        <span className="label mb-0 w-40">Rotate every {s.settings.quoteRotationSec}s</span>
        <input type="range" min={6} max={60} step={2} value={s.settings.quoteRotationSec} onChange={(e) => s.setSettings({ quoteRotationSec: Number(e.target.value) })} className="flex-1 accent-[rgb(var(--ink))]" aria-label="Quote rotation speed" />
      </label>
      <form className="grid gap-2 sm:grid-cols-[1fr_200px_auto]" onSubmit={(e) => { e.preventDefault(); if (!text.trim()) return; s.addQuote({ text: text.trim(), author: author.trim() || undefined }); setText(""); setAuthor(""); setView("mine"); }}>
        <input className="input" placeholder="A line worth keeping…" value={text} onChange={(e) => setText(e.target.value)} aria-label="Quote text" />
        <input className="input" placeholder="Who said it?" value={author} onChange={(e) => setAuthor(e.target.value)} aria-label="Quote author" />
        <Button type="submit" variant="ink" icon={<Plus size={15} />}>Add quote</Button>
      </form>
      <Segmented label="Quote list" size="sm" value={view} onChange={setView} options={[{ value: "mine", label: `Mine (${s.quotes.length})` }, { value: "lifolio", label: "Originals" }, { value: "classic", label: "Classics" }]} />
      <ul className="max-h-72 space-y-1.5 overflow-y-auto pr-1">
        {!list.length && <li className="text-hand text-xl text-muted">No quotes of your own yet.</li>}
        {list.map((q) => {
          const fav = s.favoriteQuotes.includes(q.id);
          return (
            <li key={q.id} className="flex items-start gap-2 rounded-xl border-2 border-line bg-paper px-3 py-2">
              <button type="button" aria-label={fav ? "Unfavourite" : "Favourite"} aria-pressed={fav} onClick={() => s.toggleFavoriteQuote(q.id)} className="mt-0.5">
                <Heart size={16} className={fav ? "fill-bubblegum text-ink" : "text-muted"} />
              </button>
              {q.source === "mine" ? (
                <div className="flex flex-1 flex-col gap-1 sm:flex-row">
                  <input aria-label="Edit quote" className="flex-1 bg-transparent text-hand text-xl outline-none" value={q.text} onChange={(e) => s.updateQuote(q.id, { text: e.target.value })} />
                  <input aria-label="Edit author" className="w-36 bg-transparent text-sm text-muted outline-none" value={q.author ?? ""} placeholder="author" onChange={(e) => s.updateQuote(q.id, { author: e.target.value })} />
                </div>
              ) : (
                <p className="flex-1"><span className="text-hand text-xl">{q.text}</span> <span className="text-xs text-muted">— {q.author}</span></p>
              )}
              {q.source === "mine" && (
                <button type="button" aria-label="Delete quote" onClick={() => toastDeleted("quote", s.deleteQuote(q.id))}><Trash2 size={15} /></button>
              )}
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
