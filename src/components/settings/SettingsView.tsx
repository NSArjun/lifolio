"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Compass } from "lucide-react";
import { useUI } from "@/store/ui";
import { Button } from "@/components/ui/Button";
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
import { TrashSettings } from "./TrashSettings";
import { WidgetSettings } from "./WidgetSettings";
import { FeedbackSettings } from "./FeedbackSettings";
import { AccountSettings } from "./AccountSettings";
import { syncEnabled } from "@/lib/sync/config";
import { authEnabled } from "@/lib/auth";

const TOC = [
  ...(authEnabled ? [["account", "Account"]] : []),
  ["profile", "You"], ["appearance", "Look & feel"], ["home", "Home"], ["scales", "Mood & energy"], ["categories", "Categories"],
  ["quotes", "Quotes"], ["prompts", "Prompts"], ["dates", "Dates"], ["widgets", "Widgets"], ["data", "Data"], ["trash", "Recycle bin"], ["feedback", "Feedback"],
];

export function SettingsView() {
  const router = useRouter();
  const tour = () => { router.push("/"); setTimeout(() => useUI.getState().setTourOpen(true), 500); };
  return (
    <>
      <PageHeader title="Settings & Customize" subtitle="Nothing about your life is hard-coded. Make every corner of Lifolio yours.">
        <Button size="sm" variant="sky" icon={<Compass size={15} />} onClick={tour}>Replay the app tour</Button>
      </PageHeader>
      <nav aria-label="Settings sections" className="no-scrollbar sticky top-[calc(3.5rem+1px+env(safe-area-inset-top))] z-10 -mx-4 bg-cream/85 backdrop-blur-md md:top-0 md:bg-transparent md:backdrop-blur-none mb-6 flex gap-2 overflow-x-auto px-4 py-2 md:static md:mx-0 md:px-0">
        {TOC.map(([id, label]) => <a key={id} href={`#${id}`} className="pill shrink-0 bg-paper shadow-hard-xs hover:-translate-y-px">{label}</a>)}
        <Link href="/habits" className="pill shrink-0 bg-sage on-pastel shadow-hard-xs">Habits →</Link>
        <Link href="/trackers" className="pill shrink-0 bg-mint on-pastel shadow-hard-xs">Trackers →</Link>
      </nav>
      <div className="grid gap-6">
        <AccountSettings />
        <ProfileSettings />
        <AppearanceSettings />
        <HomeSettings />
        <ScaleSettings />
        <CategorySettings />
        <QuoteSettings />
        <PromptSettings />
        <DatesSettings />
        <WidgetSettings />
        <DataSettings />
        <TrashSettings />
        <FeedbackSettings />
      </div>
      <footer className="mt-12 flex flex-col items-center gap-2 pb-6 text-center">
        <LogoLockup size={24} />
        <p className="text-hand text-2xl">{TAGLINE}</p>
        <p className="text-xs text-muted">Made with ink, paper and patience. {syncEnabled ? "Your data syncs privately to your account." : "Your data stays on this device."}</p>
      </footer>
    </>
  );
}
