"use client";

import {
  ArrowLeft,
  ArrowUpRight,
  Banknote,
  ExternalLink,
  GraduationCap,
  MapPin,
  MessageSquare,
  Scale,
  Users,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useQueryStates } from "nuqs";
import { useMemo, useState } from "react";
import { CampusVerdictBadge } from "@/components/campus-verdict-badge";
import { TuitionBadge } from "@/components/tuition-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  SentimentMeter,
  type SentimentSegment,
} from "@/components/ui/sentiment-meter";
import type {
  ComparisonOption,
  ComparisonUniversity,
} from "@/drizzle/queries/uni";
import { compareSearchParams } from "@/lib/search-params";
import { SENTIMENT_TIERS } from "@/lib/sentiment-tiers";
import { formatCountLabel } from "@/lib/utils";

function buildSegments(
  tierCounts: ComparisonUniversity["tierCounts"],
): SentimentSegment[] {
  return SENTIMENT_TIERS.map((tier) => ({
    id: tier.id,
    label: tier.label,
    count: tierCounts[tier.id] ?? 0,
    color: tier.color,
    textClass: tier.textClass,
  }));
}

export function CompareView({
  options,
  universities,
}: {
  options: ComparisonOption[];
  universities: ComparisonUniversity[];
}) {
  const [{ ids }, setCompareQuery] = useQueryStates(compareSearchParams, {
    shallow: false,
  });
  const [erroredIds, setErroredIds] = useState<number[]>([]);

  const selectedIds = useMemo(
    () =>
      universities.length > 0
        ? universities.map((uni) => uni.universityId)
        : ids.slice(0, 3),
    [universities, ids],
  );

  const availableOptions = useMemo(
    () => options.filter((opt) => !selectedIds.includes(opt.universityId)),
    [options, selectedIds],
  );

  const selectItems = useMemo(
    () => [
      { label: "Add a university to compare…", value: null },
      ...availableOptions.map((opt) => ({
        label: `${opt.title} (${opt.region})`,
        value: String(opt.universityId),
      })),
    ],
    [availableOptions],
  );

  const presetIds = useMemo(
    () => options.slice(0, 3).map((opt) => opt.universityId),
    [options],
  );

  const handleAddCampus = (value: string | null) => {
    if (!value) return;
    const parsed = Number.parseInt(value, 10);
    if (!Number.isInteger(parsed) || parsed <= 0) return;
    if (selectedIds.includes(parsed) || selectedIds.length >= 3) return;
    void setCompareQuery({ ids: [...selectedIds, parsed] });
  };

  const handleRemoveCampus = (universityId: number) => {
    const next = selectedIds.filter((id) => id !== universityId);
    void setCompareQuery({ ids: next.length > 0 ? next : null });
  };

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          variant="ghost"
          size="sm"
          render={<Link href="/account/uni" />}
          nativeButton={false}
        >
          <ArrowLeft data-icon="inline-start" aria-hidden="true" />
          Back to Universities
        </Button>

        <span className="text-xs font-medium text-muted-foreground tabular-nums">
          {selectedIds.length}/3 campuses selected
        </span>
      </div>

      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Compare Universities
        </h1>
        <p className="text-muted-foreground">
          Evaluate Campus Meter verdicts, student reviews, and campus profiles
          side by side.
        </p>
      </div>

      {/* Selector Card */}
      <Card>
        <CardContent className="flex flex-col gap-4 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="w-full sm:max-w-sm">
            <Select
              items={selectItems}
              value={null}
              disabled={
                selectedIds.length >= 3 || availableOptions.length === 0
              }
              onValueChange={handleAddCampus}
            >
              <SelectTrigger aria-label="Add university to compare">
                <SelectValue
                  placeholder={
                    selectedIds.length >= 3
                      ? "Maximum 3 campuses selected"
                      : "Add a university to compare…"
                  }
                />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {availableOptions.map((opt) => (
                    <SelectItem
                      key={opt.universityId}
                      value={String(opt.universityId)}
                    >
                      {opt.title} ({opt.region})
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {universities.map((uni) => (
              <Badge
                key={uni.universityId}
                variant="secondary"
                className="gap-1.5 py-1 pr-1.5 pl-2.5 text-xs"
              >
                <span className="max-w-44 truncate">{uni.title}</span>
                <button
                  type="button"
                  aria-label={`Remove ${uni.title} from comparison`}
                  onClick={() => handleRemoveCampus(uni.universityId)}
                  className="rounded-full p-0.5 text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
                >
                  <X className="size-3" aria-hidden="true" />
                </button>
              </Badge>
            ))}

            {selectedIds.length > 0 && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => void setCompareQuery({ ids: null })}
                className="h-7 px-2.5 text-xs"
              >
                Clear all
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Comparison Columns or Empty State */}
      {universities.length === 0 ? (
        <Empty className="bg-card/50">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Scale aria-hidden="true" />
            </EmptyMedia>
            <EmptyTitle>Pick up to 3 universities to compare</EmptyTitle>
            <EmptyDescription>
              Select campuses from the dropdown above or pin them directly from
              the Universities directory.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent className="flex-row flex-wrap justify-center gap-2">
            {presetIds.length > 0 && (
              <Button
                type="button"
                onClick={() => void setCompareQuery({ ids: presetIds })}
              >
                Compare {presetIds.length} Campuses
              </Button>
            )}
            <Button
              variant="outline"
              render={<Link href="/account/uni" />}
              nativeButton={false}
            >
              Browse Directory
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {universities.map((uni) => {
            const showImage = Boolean(
              uni.imageUrl && !erroredIds.includes(uni.universityId),
            );

            return (
              <Card
                key={uni.universityId}
                className="flex flex-col justify-between overflow-hidden"
              >
                <div className="flex flex-col gap-4">
                  <div className="relative h-40 w-full overflow-hidden bg-muted">
                    {showImage && uni.imageUrl ? (
                      <Image
                        src={uni.imageUrl}
                        alt={uni.title}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover"
                        onError={() =>
                          setErroredIds((prev) => [...prev, uni.universityId])
                        }
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                        <GraduationCap className="size-8" aria-hidden="true" />
                      </div>
                    )}
                    <Button
                      type="button"
                      variant="secondary"
                      size="icon-sm"
                      aria-label={`Remove ${uni.title}`}
                      onClick={() => handleRemoveCampus(uni.universityId)}
                      className="absolute top-3 right-3 rounded-full bg-background/90 shadow-xs backdrop-blur-xs hover:bg-background"
                    >
                      <X className="size-3.5" aria-hidden="true" />
                    </Button>
                  </div>

                  <CardHeader className="gap-1">
                    <CardTitle
                      dir="auto"
                      className="line-clamp-2 min-h-[2.75rem] text-lg leading-snug wrap-anywhere"
                    >
                      {uni.title}
                    </CardTitle>
                    <CardDescription className="flex items-center gap-1.5">
                      <MapPin
                        className="size-3.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span dir="auto" className="truncate">
                        {uni.region}, {uni.country}
                      </span>
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="flex flex-col gap-5">
                    <div className="rounded-xl border bg-muted/20 p-3">
                      <SentimentMeter
                        unitLabel="Votes"
                        segments={buildSegments(uni.tierCounts)}
                      />
                    </div>

                    <dl className="flex flex-col gap-2.5 text-sm">
                      <div className="flex items-center justify-between gap-2 border-b border-border/60 pb-2">
                        <dt className="text-muted-foreground">
                          Overall Verdict
                        </dt>
                        <dd className="shrink-0">
                          <CampusVerdictBadge verdict={uni.verdict} />
                        </dd>
                      </div>

                      <div className="flex items-center justify-between gap-2 border-b border-border/60 pb-2">
                        <dt className="text-muted-foreground">Live Reviews</dt>
                        <dd className="font-medium text-foreground tabular-nums">
                          {formatCountLabel(
                            uni.liveReviewCount,
                            "vote",
                            "votes",
                            true,
                          )}
                        </dd>
                      </div>

                      <div className="flex items-center justify-between gap-2 border-b border-border/60 pb-2">
                        <dt className="inline-flex items-center gap-1.5 text-muted-foreground">
                          <MessageSquare
                            className="size-3.5"
                            aria-hidden="true"
                          />
                          Discussions
                        </dt>
                        <dd className="font-medium text-foreground tabular-nums">
                          {formatCountLabel(
                            uni.discussionCount,
                            "thread",
                            "threads",
                            true,
                          )}
                        </dd>
                      </div>

                      <div className="flex items-center justify-between gap-2 border-b border-border/60 pb-2">
                        <dt className="inline-flex items-center gap-1.5 text-muted-foreground">
                          <Users className="size-3.5" aria-hidden="true" />
                          Student Body
                        </dt>
                        <dd className="font-medium text-foreground tabular-nums">
                          {uni.studentCount || "—"}
                        </dd>
                      </div>

                      <div className="flex items-center justify-between gap-2 border-b border-border/60 pb-2">
                        <dt className="inline-flex items-center gap-1.5 text-muted-foreground">
                          <Banknote className="size-3.5" aria-hidden="true" />
                          Tuition
                        </dt>
                        <dd className="text-right">
                          {uni.tuitionTier ? (
                            <TuitionBadge
                              tier={uni.tuitionTier}
                              range={uni.tuitionRange}
                              showRangeInline
                            />
                          ) : (
                            <span className="text-xs text-muted-foreground">
                              —
                            </span>
                          )}
                        </dd>
                      </div>

                      <div className="flex flex-col gap-1 pt-0.5">
                        <dt className="text-xs font-medium text-muted-foreground">
                          Campus Address
                        </dt>
                        <dd
                          dir="auto"
                          className="line-clamp-2 min-h-10 text-xs leading-5 text-foreground wrap-anywhere"
                        >
                          {uni.address}
                        </dd>
                      </div>
                    </dl>
                  </CardContent>
                </div>

                <CardFooter className="flex flex-wrap gap-2 border-t pt-4">
                  <Button
                    render={<Link href={`/account/uni/${uni.universityId}`} />}
                    nativeButton={false}
                    className="min-w-0 flex-1"
                  >
                    View Profile
                    <ArrowUpRight data-icon="inline-end" aria-hidden="true" />
                  </Button>
                  {uni.websiteLink && (
                    <Button
                      variant="outline"
                      render={
                        <a
                          href={uni.websiteLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Visit ${uni.title} website`}
                        >
                          <ExternalLink className="size-4" aria-hidden="true" />
                        </a>
                      }
                      nativeButton={false}
                    />
                  )}
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
