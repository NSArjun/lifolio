import { Suspense } from "react";
import { JournalView } from "@/components/journal/JournalView";

export const metadata = { title: "Journal" };

export default function JournalRoute() {
  return (
    <Suspense>
      <JournalView />
    </Suspense>
  );
}
