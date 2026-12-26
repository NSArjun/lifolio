"use client";
import Link from "next/link";
import { PageHeader } from "@/components/shell/PageHeader";
import { LogoLockup } from "@/components/brand";
import { TAGLINE } from "@/lib/brand";
import { ProfileSettings } from "./ProfileSettings";
import { AppearanceSettings } from "./AppearanceSettings";
import { HomeSettings } from "./HomeSettings";
import { ScaleSettings } from "./ScaleSettings";
import { CategorySettings } from "./CategorySettings";
import { QuoteSettings } from "./QuoteSettings";
import { PromptSettings } from "./PromptSettings";
import { DatesSettings } from "./DatesSettings";
import { DataSettings } from "./DataSettings";

const TOC = [
  ["profile", "You"], ["appearance", "Look & feel"], ["home", "Home"], ["scales", "Mood & energy"], ["categories", "Categories"],
  ["quotes", "Quotes"], ["prompts", "Prompts"], ["dates", "Dates"], ["data", "Data"],
];

export function SettingsView() {
  return (
    <>
      <PageHeader title="Settings & Customize" subtitle="Nothing about your life is hard-coded. Make every corner of Lifolio yours." />
      <nav aria-label="Settings sections" className="no-scrollbar sticky top-0 z-10 -mx-4 mb-6 flex gap-2 overflow-x-auto px-4 py-2 md:static md:mx-0 md:px-0">
        {TOC.map(([id, label]) => <a key={id} href={`#${id}`} className="pill shrink-0 bg-paper shadow-hard-xs hover:-translate-y-px">{label}</a>)}
        <Link href="/habits" className="pill shrink-0 bg-sage on-pastel shadow-hard-xs">Habits →</Link>
        <Link href="/trackers" className="pill shrink-0 bg-mint on-pastel shadow-hard-xs">Trackers →</Link>
      </nav>
      <div className="grid gap-6">
        <ProfileSettings />
        <AppearanceSettings />
        <HomeSettings />
        <ScaleSettings />
        <CategorySettings />
        <QuoteSettings />
        <PromptSettings />
        <DatesSettings />
        <DataSettings />
      </div>
      <footer className="mt-12 flex flex-col items-center gap-2 pb-6 text-center">
        <LogoLockup size={30} />
        <p className="text-hand text-2xl">{TAGLINE}</p>
        <p className="text-xs text-muted">Made with ink, paper and patience. Your data stays on this device.</p>
      </footer>
    </>
  );
}
