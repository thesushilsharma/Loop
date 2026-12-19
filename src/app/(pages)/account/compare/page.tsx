import type { Metadata } from "next";
import { Suspense } from "react";
import { CompareView } from "@/components/compare-view";
import { Skeleton } from "@/components/ui/skeleton";
import {
  getUniversitiesForComparison,
  getUniversityComparisonOptions,
} from "@/drizzle/queries/uni";
import { verifySession } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Compare Universities | Loop",
  description:
    "Compare Campus Meter verdicts, review breakdowns, and student communities side by side.",
};

function CompareSkeleton() {
  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8">
      <Skeleton className="h-8 w-40" />
      <div className="flex flex-col gap-2">
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-5 w-96 max-w-full" />
      </div>
      <Skeleton className="h-20 w-full rounded-xl" />
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {["c1", "c2", "c3"].map((key) => (
          <Skeleton key={key} className="h-[540px] w-full rounded-xl" />
        ))}
      </div>
    </div>
  );
}

function parseCompareIds(raw: string | string[] | undefined): number[] {
  const joined = Array.isArray(raw) ? raw.join(",") : (raw ?? "");
  return Array.from(
    new Set(
      joined
        .split(",")
        .map((part) => Number.parseInt(part.trim(), 10))
        .filter((num) => Number.isInteger(num) && num > 0),
    ),
  ).slice(0, 3);
}

async function CompareContent({
  searchParams,
}: {
  searchParams: Promise<{ ids?: string | string[] }>;
}) {
  await verifySession();
  const resolved = await searchParams;
  const ids = parseCompareIds(resolved.ids);

  const [options, universities] = await Promise.all([
    getUniversityComparisonOptions(),
    getUniversitiesForComparison(ids),
  ]);

  return <CompareView options={options} universities={universities} />;
}

export default function ComparePage({
  searchParams,
}: {
  searchParams: Promise<{ ids?: string | string[] }>;
}) {
  return (
    <Suspense fallback={<CompareSkeleton />}>
      <CompareContent searchParams={searchParams} />
    </Suspense>
  );
}
