"use client";
import { Download } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import type { ISODate } from "@/lib/types";
import { useStore } from "@/store";
import { useToday } from "@/lib/hooks/useNow";
import { isISO } from "@/lib/date";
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
  const [date, setDate] = useState<ISODate>(initial && isISO(initial) ? initial : today);
  const select = (d: ISODate) => { setDate(d); router.replace(`/journal?date=${d}`, { scroll: false }); };
  const exportAll = () => {
    const s = useStore.getState();
    download(`lifolio-journal-${today}.md`, journalToMarkdown(s.journal, s.dayLogs, s.moodScale), "text/markdown");
  };

  return (
    <>
      <PageHeader title="Journal" subtitle="A page a day. Write, stick things in, doodle in the margins.">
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
