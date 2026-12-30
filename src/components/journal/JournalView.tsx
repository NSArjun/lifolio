"use client";
import { ChevronLeft, ChevronRight, Download } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import type { ISODate } from "@/lib/types";
import { useStore } from "@/store";
import { useToday } from "@/lib/hooks/useNow";
import { addDaysISO, isISO } from "@/lib/date";
import { download, journalToMarkdown } from "@/lib/export";
import { PageHeader } from "@/components/shell/PageHeader";
import { Button } from "@/components/ui/Button";
import { EntryList } from "./EntryList";
import { JournalPage } from "./JournalPage";

export function JournalView() {
  const today = useToday();
  const params = useSearchParams();
  const router = useRouter();
  const initial = params.get("date");
  const [date, setDate] = useState<ISODate>(initial && isISO(initial) && initial <= today ? initial : today);
  /** Any past day can get a page; future days can't. */
  const select = (d: ISODate) => { const next = d > today ? today : d; setDate(next); router.replace(`/journal?date=${next}`, { scroll: false }); };
  const exportAll = () => {
    const s = useStore.getState();
    download(`lifolio-journal-${today}.md`, journalToMarkdown(s.journal, s.dayLogs, s.moodScale), "text/markdown");
  };

  return (
    <>
      <PageHeader title="Journal" subtitle="A page a day. Write, stick things in, doodle in the margins.">
        <div className="flex items-center gap-1 rounded-full border-2 border-line bg-paper p-1 shadow-hard-xs" role="group" aria-label="Choose a day">
          <button type="button" aria-label="Previous day" onClick={() => select(addDaysISO(date, -1))} className="grid h-8 w-8 place-items-center rounded-full hover:bg-butter/50"><ChevronLeft size={17} /></button>
          <input type="date" value={date} max={today} aria-label="Write on a date" onChange={(e) => isISO(e.target.value) && select(e.target.value)}
            className="w-[8.75rem] bg-transparent px-1 text-sm font-bold outline-none" />
          <button type="button" aria-label="Next day" disabled={date >= today} onClick={() => select(addDaysISO(date, 1))} className="grid h-8 w-8 place-items-center rounded-full hover:bg-butter/50 disabled:opacity-30"><ChevronRight size={17} /></button>
        </div>
        {date !== today && <Button size="sm" variant="butter" onClick={() => select(today)}>Today&apos;s page</Button>}
        <Button size="sm" variant="paper" icon={<Download size={16} />} onClick={exportAll}>Export Markdown</Button>
      </PageHeader>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <JournalPage date={date} />
        <EntryList selected={date} today={today} onSelect={select} />
      </div>
    </>
  );
}
