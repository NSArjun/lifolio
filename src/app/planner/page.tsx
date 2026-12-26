import { Suspense } from "react";
import { PlannerView } from "@/components/planner/PlannerView";

export const metadata = { title: "Planner" };

export default function PlannerPage() {
  return (
    <Suspense>
      <PlannerView />
    </Suspense>
  );
}
