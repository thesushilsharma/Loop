"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { DashboardView } from "@/components/dashboard-view";
import Header from "@/components/header";
import { SuggestionList } from "@/components/suggestion-list";
import { UniCard } from "@/components/uni-card";
import {
  BREAK_UI_DATASETS,
  type BreakUiDataset,
  type BreakUiMode,
} from "@/lib/dev/break-ui-fixtures";

type Surface = "all" | "header" | "dashboard" | "universities" | "suggestions";
type WidthPreset = "full" | "320" | "2560";

const MODES: Array<{ value: BreakUiMode; label: string }> = [
  { value: "demo", label: "Demo" },
  { value: "worst", label: "Worst case" },
  { value: "empty", label: "Empty" },
  { value: "one", label: "One" },
  { value: "huge", label: "1,000 rows" },
];

function SeededUniGrid({ dataset }: { dataset: BreakUiDataset }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: Infinity,
            retry: false,
            enabled: false,
          },
        },
      }),
  );

  useEffect(() => {
    client.clear();
    for (const [uniId, reviews] of Object.entries(
      dataset.reviewsByUniversityId,
    )) {
      client.setQueryData(["reviews", uniId], reviews);
    }
  }, [client, dataset]);

  return (
    <QueryClientProvider client={client}>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {dataset.universities.map((uni) => (
          <UniCard key={uni.universityId} uni={uni} />
        ))}
      </div>
    </QueryClientProvider>
  );
}

export function BreakUiHarness() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const rawMode = searchParams.get("data") as BreakUiMode | null;
  const mode: BreakUiMode =
    rawMode && rawMode in BREAK_UI_DATASETS ? rawMode : "demo";

  const rawSurface = searchParams.get("surface") as Surface | null;
  const surface: Surface =
    rawSurface &&
    ["all", "header", "dashboard", "universities", "suggestions"].includes(
      rawSurface,
    )
      ? rawSurface
      : "all";

  const rawWidth = searchParams.get("w") as WidthPreset | null;
  const widthPreset: WidthPreset =
    rawWidth && ["full", "320", "2560"].includes(rawWidth) ? rawWidth : "full";

  const isRtl = searchParams.get("rtl") === "1";
  const isDark = searchParams.get("dark") === "1";

  const dataset = useMemo(() => BREAK_UI_DATASETS[mode], [mode]);

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams.toString());
    next.set(key, value);
    router.replace(`${pathname}?${next.toString()}`, { scroll: false });
  };

  const containerClass =
    widthPreset === "320"
      ? "mx-auto w-[320px] border-x border-dashed border-neutral-400"
      : widthPreset === "2560"
        ? "mx-auto w-[2560px]"
        : "w-full";

  return (
    <div
      dir={isRtl ? "rtl" : "ltr"}
      className={
        isDark
          ? "dark min-h-dvh bg-background text-foreground pb-28"
          : "min-h-dvh bg-background text-foreground pb-28"
      }
    >
      <div className={containerClass}>
        {(surface === "all" || surface === "header") && (
          <section className="border-b pb-6">
            <Header
              isAuthenticated={dataset.isAuthenticated}
              user={dataset.user}
            />
          </section>
        )}

        {(surface === "all" || surface === "dashboard") && (
          <section className="border-b py-6">
            <DashboardView
              recentActivity={dataset.recentActivity}
              universities={dataset.trendingUniversities}
            />
          </section>
        )}

        {(surface === "all" || surface === "universities") && (
          <section className="mx-auto max-w-7xl border-b px-4 py-8 sm:px-6 lg:px-8">
            <h2 className="mb-4 text-xl font-semibold">
              Universities ({dataset.universities.length})
            </h2>
            <SeededUniGrid dataset={dataset} />
          </section>
        )}

        {(surface === "all" || surface === "suggestions") && (
          <section className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
            <h2 className="mb-4 text-xl font-semibold">
              Suggestions ({dataset.suggestions.length})
            </h2>
            <SuggestionList initialSuggestions={dataset.suggestions} />
          </section>
        )}
      </div>

      {/* Dev-only Break UI Segmented Toggle (neutral chrome) */}
      <div
        style={{
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}
        className="fixed bottom-4 left-1/2 z-50 flex max-w-[calc(100vw-1rem)] -translate-x-1/2 flex-wrap items-center justify-center gap-2 rounded-full border border-neutral-300 bg-neutral-100/95 p-1.5 text-xs text-neutral-700 shadow-lg backdrop-blur-sm"
      >
        <div className="flex items-center rounded-full bg-neutral-200 p-0.5">
          {MODES.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => updateParam("data", item.value)}
              className={
                mode === item.value
                  ? "rounded-full bg-white px-2.5 py-1 font-medium text-neutral-900 shadow-xs"
                  : "rounded-full px-2.5 py-1 font-medium text-neutral-600 hover:text-neutral-900"
              }
            >
              {item.label}
            </button>
          ))}
        </div>

        <select
          aria-label="Surface"
          value={surface}
          onChange={(e) => updateParam("surface", e.target.value)}
          className="rounded-full border border-neutral-300 bg-white px-2 py-1 text-xs text-neutral-800"
        >
          <option value="all">All</option>
          <option value="header">Header</option>
          <option value="dashboard">Dashboard</option>
          <option value="universities">Universities</option>
          <option value="suggestions">Suggestions</option>
        </select>

        <select
          aria-label="Width"
          value={widthPreset}
          onChange={(e) => updateParam("w", e.target.value)}
          className="rounded-full border border-neutral-300 bg-white px-2 py-1 text-xs text-neutral-800"
        >
          <option value="full">Fluid</option>
          <option value="320">320px</option>
          <option value="2560">2560px</option>
        </select>

        <button
          type="button"
          onClick={() => updateParam("rtl", isRtl ? "0" : "1")}
          className={
            isRtl
              ? "rounded-full bg-white px-2 py-1 font-medium text-neutral-900 shadow-xs"
              : "rounded-full px-2 py-1 text-neutral-600"
          }
        >
          RTL
        </button>

        <button
          type="button"
          onClick={() => updateParam("dark", isDark ? "0" : "1")}
          className={
            isDark
              ? "rounded-full bg-white px-2 py-1 font-medium text-neutral-900 shadow-xs"
              : "rounded-full px-2 py-1 text-neutral-600"
          }
        >
          Dark
        </button>
      </div>
    </div>
  );
}
