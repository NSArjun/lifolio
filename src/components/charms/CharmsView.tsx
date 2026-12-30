"use client";
import clsx from "clsx";
import { format } from "date-fns";
import { motion } from "framer-motion";
import { Lock, RotateCcw, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import { useStore } from "@/store";
import { useToday } from "@/lib/hooks/useNow";
import { useAnimationLevel } from "@/lib/hooks/useAnimationLevel";
import { dur, EASE } from "@/lib/motion";
import { charmProgress } from "@/lib/selectors";
import { CHARMS, TIER_LABEL, type CharmDef, type CharmId, type CharmMetal, type CharmTier } from "@/lib/presets/charms";
import { PageHeader } from "@/components/shell/PageHeader";
import { CharmArt } from "@/components/art/CharmArt";
import { ProgressBar } from "@/components/ui/ProgressRing";

const TINTS = ["bg-butter/40", "bg-sky/40", "bg-bubblegum/40", "bg-sage/40", "bg-coral/40", "bg-mint/40"];
const TIER_STYLE: Record<CharmTier, string> = { medium: "bg-sky on-pastel", hard: "bg-coral on-pastel", egg: "bg-butter on-pastel" };
const TIER_LINE: Record<CharmTier, string> = {
  medium: "A few weeks of showing up.",
  hard: "Months of steady effort. Wear these proudly.",
  egg: "Hidden around Lifolio. Curiosity finds them.",
};
const TIERS: CharmTier[] = ["medium", "hard", "egg"];
const METAL_NAME: Record<CharmMetal, string> = { gold: "Gold", silver: "Sterling silver", rose: "Rose gold", bronze: "Bronze" };
const face = "absolute inset-0 flex flex-col items-center rounded-card border-2 border-line p-4 text-center shadow-hard [backface-visibility:hidden] [-webkit-backface-visibility:hidden]";

function CharmCard({ charm, index, at, flipped, onFlip }: { charm: CharmDef; index: number; at?: string; flipped: boolean; onFlip: () => void }) {
  const level = useAnimationLevel();
  const today = useToday();
  const state = useStore();
  const progress = useMemo(() => (at ? null : charmProgress(charm.id, state, today)), [at, charm.id, state, today]);
  const hidden = !at && charm.secret;
  const name = hidden ? "???" : charm.name;

  return (
    <button type="button" onClick={onFlip} aria-pressed={flipped}
      aria-label={`${at ? "" : "Locked: "}${name}. ${flipped ? "Showing how to earn it" : "Tap to see how to earn it"}`}
      className="group relative block h-[17.5rem] w-full text-left [perspective:1100px]">
      <motion.div className="relative h-full w-full [transform-style:preserve-3d]"
        animate={{ rotateY: flipped ? 180 : 0 }} transition={{ duration: dur(level, 0.55), ease: EASE.out }}>
        {/* front */}
        <div className={clsx(face, "justify-center transition-transform group-hover:-translate-y-0.5", at ? TINTS[index % TINTS.length] : "border-dashed bg-card")}>
          <span className="mb-2 grid h-32 w-32 place-items-center">
            <CharmArt id={charm.id} size={116} locked={!at} />
          </span>
          <span className="font-display text-lg font-extrabold leading-tight">{name}</span>
          <span className={clsx("mt-1 text-sm", at ? "font-semibold" : "font-hand text-lg leading-6 text-muted")}>
            {at ? `Found ${format(new Date(at), "MMM d, yyyy")}` : charm.hint}
          </span>
          <span className={clsx("absolute left-3 top-3 rounded-full border-2 border-line px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider", TIER_STYLE[charm.tier])}>{TIER_LABEL[charm.tier]}</span>
          {!at && <span className="absolute right-3 top-3 grid h-7 w-7 place-items-center rounded-full border-2 border-line bg-paper text-muted" aria-hidden><Lock size={13} /></span>}
        </div>
        {/* back */}
        <div className={clsx(face, "justify-between bg-paper [transform:rotateY(180deg)]")} aria-hidden={!flipped}>
          <div className="w-full">
            <p className="flex items-center justify-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-muted">
              {charm.secret && <Sparkles size={12} />}{TIER_LABEL[charm.tier]} · {METAL_NAME[charm.metal]}
            </p>
            <p className="mt-1 font-display text-lg font-extrabold leading-tight">{charm.name}</p>
            <div className="mx-auto mt-3 w-full rounded-2xl border-2 border-line bg-butter/30 px-3 py-2.5">
              <p className="label mb-0.5">How to earn it</p>
              <p className="text-sm font-semibold leading-snug">{charm.how}</p>
            </div>
          </div>
          <div className="w-full">
            {at ? (
              <p className="rounded-full border-2 border-line bg-mint px-3 py-1 text-sm font-bold on-pastel">Earned {format(new Date(at), "MMM d, yyyy")}</p>
            ) : progress ? (
              <div className="text-left">
                <p className="mb-1 flex justify-between text-xs font-bold"><span className="truncate">{progress.unit}</span><span className="tabular-nums">{progress.current}/{progress.target}</span></p>
                <ProgressBar value={progress.current / progress.target} color="coral" label={`${charm.name} progress`} />
              </div>
            ) : (
              <p className="font-hand text-lg leading-6 text-muted">{charm.hint}</p>
            )}
            <p className="mt-2 flex items-center justify-center gap-1 text-[11px] font-bold text-muted"><RotateCcw size={11} /> Tap to flip back</p>
          </div>
        </div>
      </motion.div>
    </button>
  );
}

/** The Charm Box: metal pendants that flip over to show how each one is earned. */
export function CharmsView() {
  const charms = useStore((s) => s.charms);
  const eggs = useStore((s) => s.settings.easterEggs);
  const [flipped, setFlipped] = useState<Set<CharmId>>(new Set());
  const list = CHARMS.filter((c) => eggs || !c.secret || charms[c.id]);
  const got = list.filter((c) => charms[c.id]).length;
  const flip = (id: CharmId) => setFlipped((f) => { const n = new Set(f); if (n.has(id)) n.delete(id); else n.add(id); return n; });

  return (
    <>
      <PageHeader title="Charm Box" subtitle="Little keepsakes for the things you keep doing. Tap a charm to see how it's earned." />
      <div className="mb-6 max-w-md">
        <p className="mb-1 text-sm font-bold">{got} of {list.length} collected</p>
        <ProgressBar value={list.length ? got / list.length : 0} color="coral" label="Charms collected" />
      </div>
      <div className="space-y-8">
        {TIERS.map((tier) => {
          const group = list.filter((c) => c.tier === tier);
          if (!group.length) return null;
          return (
            <section key={tier} aria-labelledby={`tier-${tier}`}>
              <header className="mb-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <h2 id={`tier-${tier}`} className="font-display text-2xl font-extrabold">{TIER_LABEL[tier]}{tier === "egg" ? "s" : ""}</h2>
                <span className="text-sm font-bold">{group.filter((c) => charms[c.id]).length}/{group.length}</span>
                <span className="text-sm text-muted">{TIER_LINE[tier]}</span>
              </header>
              <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                {group.map((c) => (
                  <li key={c.id}><CharmCard charm={c} index={CHARMS.indexOf(c)} at={charms[c.id]} flipped={flipped.has(c.id)} onFlip={() => flip(c.id)} /></li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </>
  );
}
