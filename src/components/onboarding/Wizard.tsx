"use client";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Compass, Wand2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import clsx from "clsx";
import { LogoLockup } from "@/components/brand";
import { Button } from "@/components/ui/Button";
import { useStore } from "@/store";
import { useUI } from "@/store/ui";
import { initialData } from "@/store/defaults";
import { useHydrated } from "@/lib/hooks/useHydrated";
import { useAnimationLevel } from "@/lib/hooks/useAnimationLevel";
import { dist, dur, EASE } from "@/lib/motion";
import { buildDemoData } from "@/lib/demo";
import type { OnboardingDraft } from "./draft";
import { applyDraft } from "./applyDraft";
import { StepProfile } from "./StepProfile";
import { StepFocus } from "./StepFocus";
import { StepHabits } from "./StepHabits";
import { StepTrackers } from "./StepTrackers";
import { StepGoals } from "./StepGoals";
import { StepWelcome } from "./StepWelcome";
import { StepDone } from "./StepDone";

const STEPS = [
  { title: "Welcome to Lifolio", sub: "One cosy place for your plans, habits, trackers and journal.", Cmp: StepWelcome },
  { title: "Hello there.", sub: "A few quick questions so Lifolio feels like yours.", Cmp: StepProfile },
  { title: "What matters this year?", sub: "Pick a few focus areas. We'll use them to suggest habits.", Cmp: StepFocus },
  { title: "Choose a few habits", sub: "Start small. You can add, edit or archive them later.", Cmp: StepHabits },
  { title: "What would you like to track?", sub: "Water is just one idea. Track anything, any way you like.", Cmp: StepTrackers },
  { title: "Dream a little", sub: "Set up to three goals, then pick your colours.", Cmp: StepGoals },
  { title: "You're all set", sub: "Here's your Lifolio. You can change any of it later.", Cmp: StepDone },
];

/** Server and first client render use defaults; remount with stored values once hydrated. */
export function Wizard() {
  const hydrated = useHydrated();
  return <WizardSteps key={hydrated ? "stored" : "default"} hydrated={hydrated} />;
}

function WizardSteps({ hydrated }: { hydrated: boolean }) {
  const router = useRouter();
  const level = useAnimationLevel();
  const s = hydrated ? useStore.getState() : initialData();
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [draft, setDraft] = useState<OnboardingDraft>(() => ({
    name: s.profile.name,
    avatar: s.profile.avatar,
    weekStartsOn: s.settings.weekStartsOn,
    birthday: s.profile.birthday,
    calendarStyle: s.settings.calendarStyle,
    focusAreas: s.profile.focusAreas,
    habits: [],
    trackers: [],
    goals: [],
    palette: s.settings.palette,
    animationLevel: s.settings.animationLevel,
  }));
  const update = (patch: Partial<OnboardingDraft>) => setDraft((d) => ({ ...d, ...patch }));
  const go = (n: number) => { setDir(n > step ? 1 : -1); setStep(n); };
  const finish = (tour: boolean) => {
    applyDraft(draft);
    router.replace("/");
    if (tour) setTimeout(() => useUI.getState().setTourOpen(true), 600);
  };
  const loadDemo = () => {
    useStore.getState().replaceAll(buildDemoData(undefined, { settings: { ...useStore.getState().settings, palette: draft.palette, animationLevel: draft.animationLevel } }));
    router.replace("/");
  };
  const last = step === STEPS.length - 1;
  /** Skipping a step discards whatever was picked on it. */
  const skip = () => {
    const cleared: Partial<OnboardingDraft>[] = [{}, {}, { focusAreas: [] }, { habits: [] }, { trackers: [] }, { goals: [] }, {}];
    setDraft({ ...draft, ...cleared[step] });
    go(step + 1);
  };
  const { Cmp, title, sub } = STEPS[step];

  return (
    <div className="mx-auto flex min-h-screen max-w-3xl flex-col px-4 py-8 md:py-12">
      <div className="mb-6 flex items-center justify-between">
        <LogoLockup size={24} />
        <Button size="sm" variant="butter" icon={<Wand2 size={15} />} onClick={loadDemo}>Load demo data</Button>
      </div>

      <div className="relative flex-1 rounded-[28px] border-2 border-line bg-card p-6 shadow-hard-lg md:p-10">
        {step === 0 && (
          <div className="mb-8 flex justify-center">
            <LogoLockup variant="stacked" size={42} animate />
          </div>
        )}
        <div className="mb-6 flex items-center gap-2" aria-label={`Step ${step + 1} of ${STEPS.length}`}>
          {STEPS.map((_, i) => (
            <span key={i} className={clsx("h-2.5 rounded-full border-2 border-line transition-all duration-300", i === step ? "w-8 bg-ink" : i < step ? "w-2.5 bg-sage" : "w-2.5 bg-paper")} />
          ))}
          <span className="ml-2 text-xs font-bold uppercase tracking-wider text-muted">Step {step + 1} of {STEPS.length}</span>
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={step}
            initial={{ opacity: 0, x: dist(level, 24 * dir) }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: dist(level, -24 * dir) }}
            transition={{ duration: dur(level, 0.22), ease: EASE.out }}
          >
            <h1 className="font-display text-4xl font-extrabold md:text-5xl">{title}</h1>
            <p className="mb-7 mt-2 text-lg text-muted">{sub}</p>
            <Cmp draft={draft} update={update} />
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="mt-6 flex items-center justify-between gap-3">
        <Button variant="ghost" icon={<ArrowLeft size={16} />} onClick={() => go(step - 1)} disabled={step === 0}>Back</Button>
        {last ? (
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="paper" onClick={() => finish(false)}>Skip the tour</Button>
            <Button variant="ink" size="lg" icon={<Compass size={18} />} onClick={() => finish(true)}>Start with a tour</Button>
          </div>
        ) : (
          <div className="flex gap-2">
            {step > 0 && <Button variant="paper" onClick={skip}>Skip</Button>}
            <Button variant="ink" size="lg" onClick={() => go(step + 1)}>
              {step === 0 ? "Let's begin" : "Next"} <ArrowRight size={18} />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
