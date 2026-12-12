import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BreakUiHarness } from "@/components/dev/break-ui-harness";

export default function BreakUiPage() {
  if (process.env.NODE_ENV !== "development") {
    notFound();
  }

  return (
    <Suspense
      fallback={<div className="p-8 text-sm">Loading break-ui harness...</div>}
    >
      <BreakUiHarness />
    </Suspense>
  );
}
