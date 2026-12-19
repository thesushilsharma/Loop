"use client";

import type { ColumnDef } from "@tanstack/react-table";
import {
  ArrowUpDown,
  Award,
  Crown,
  Medal,
  MessageSquare,
  Star,
  TrendingUp,
  Trophy,
} from "lucide-react";
import Link from "next/link";
import { throttle, useQueryStates } from "nuqs";
import { useMemo } from "react";
import { ReputationBadge } from "@/components/reputation-badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  createDataTableColumnHelper,
  DataTable,
  type dataTableFeatures,
} from "@/components/ui/data-table";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { LeaderboardContributor } from "@/drizzle/queries/leaderboard";
import { splitUserName } from "@/lib/auth/types";
import {
  type LeaderboardCategory,
  leaderboardSearchParams,
} from "@/lib/search-params";
import { formatCount, getInitials } from "@/lib/utils";

interface RankedContributor extends LeaderboardContributor {
  rank: number;
  metricValue: number;
  isSelf: boolean;
}

function splitForInitials(name: string): string {
  const { firstName, lastName } = splitUserName(name);
  return getInitials(firstName, lastName, name);
}

function getMetricValue(
  contributor: LeaderboardContributor,
  category: LeaderboardCategory,
): number {
  switch (category) {
    case "reviews":
      return contributor.reviewsCount;
    case "posts":
      return contributor.postsCount;
    case "comments":
      return contributor.commentsCount;
    default:
      return contributor.reputationPoints;
  }
}

function getMetricLabel(category: LeaderboardCategory): string {
  switch (category) {
    case "reviews":
      return "Reviews";
    case "posts":
      return "Suggestions";
    case "comments":
      return "Comments";
    default:
      return "Points";
  }
}

function RankBadge({ index }: { index: number }) {
  if (index === 0) {
    return (
      <span className="inline-flex size-7 items-center justify-center rounded-full bg-warning/20 text-warning-foreground dark:text-warning">
        <Crown className="size-4" aria-hidden="true" />
      </span>
    );
  }
  if (index === 1) {
    return (
      <span className="inline-flex size-7 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
        <Medal className="size-4" aria-hidden="true" />
      </span>
    );
  }
  if (index === 2) {
    return (
      <span className="inline-flex size-7 items-center justify-center rounded-full bg-accent text-accent-foreground">
        <Award className="size-4" aria-hidden="true" />
      </span>
    );
  }
  return (
    <span className="inline-flex w-7 justify-center text-sm font-medium text-muted-foreground tabular-nums">
      {index + 1}
    </span>
  );
}

const columnHelper = createDataTableColumnHelper<RankedContributor>();

export function LeaderboardView({
  contributors,
  currentUserId,
}: {
  contributors: LeaderboardContributor[];
  currentUserId: string;
}) {
  const [{ tab: category, filter }, setLeaderboardParams] = useQueryStates(
    leaderboardSearchParams,
  );

  const ranked = useMemo<RankedContributor[]>(() => {
    return [...contributors]
      .sort((a, b) => getMetricValue(b, category) - getMetricValue(a, category))
      .map((contributor, index) => ({
        ...contributor,
        rank: index + 1,
        metricValue: getMetricValue(contributor, category),
        isSelf: contributor.authId === currentUserId,
      }));
  }, [contributors, category, currentUserId]);

  const metricLabel = getMetricLabel(category);

  const columns = useMemo(
    () =>
      columnHelper.columns([
        columnHelper.accessor("rank", {
          header: ({ column }) => (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="-ml-2"
              onClick={() =>
                column.toggleSorting(column.getIsSorted() === "asc")
              }
            >
              Rank
              <ArrowUpDown data-icon="inline-end" aria-hidden="true" />
            </Button>
          ),
          cell: ({ row }) => <RankBadge index={row.original.rank - 1} />,
        }),
        columnHelper.accessor("name", {
          header: ({ column }) => (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="-ml-2"
              onClick={() =>
                column.toggleSorting(column.getIsSorted() === "asc")
              }
            >
              Contributor
              <ArrowUpDown data-icon="inline-end" aria-hidden="true" />
            </Button>
          ),
          cell: ({ row }) => {
            const contributor = row.original;
            return (
              <div className="flex min-w-0 items-center gap-3">
                <Avatar className="size-9 shrink-0">
                  <AvatarFallback>
                    {splitForInitials(contributor.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p
                    dir="auto"
                    className="truncate text-sm font-medium text-foreground"
                  >
                    {contributor.name}
                    {contributor.isSelf && (
                      <span className="ml-1.5 text-xs font-normal text-primary">
                        (You)
                      </span>
                    )}
                  </p>
                  <p className="text-xs capitalize text-muted-foreground sm:hidden">
                    {contributor.reputationLevel}
                  </p>
                </div>
              </div>
            );
          },
        }),
        columnHelper.accessor("reputationLevel", {
          header: () => <span className="hidden sm:inline">Tier</span>,
          cell: ({ row }) => (
            <div className="hidden sm:block">
              <ReputationBadge
                level={row.original.reputationLevel}
                points={row.original.reputationPoints}
                showPoints={false}
                size="sm"
              />
            </div>
          ),
        }),
        columnHelper.accessor("metricValue", {
          header: ({ column }) => (
            <div className="flex justify-end">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="-mr-2"
                onClick={() =>
                  column.toggleSorting(column.getIsSorted() === "asc")
                }
              >
                {metricLabel}
                <ArrowUpDown data-icon="inline-end" aria-hidden="true" />
              </Button>
            </div>
          ),
          cell: ({ row }) => (
            <div className="text-right text-sm font-semibold text-primary tabular-nums">
              {formatCount(row.original.metricValue)}
            </div>
          ),
        }),
      ]) as ReadonlyArray<
        ColumnDef<typeof dataTableFeatures, RankedContributor, unknown>
      >,
    [metricLabel],
  );

  const topThree = ranked.length >= 3 ? [ranked[1], ranked[0], ranked[2]] : [];

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-2 border-b pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2.5">
            <Trophy className="size-7 text-primary" aria-hidden="true" />
            <h1 className="text-balance text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Community Leaderboard
            </h1>
          </div>
          <p className="max-w-[60ch] text-pretty text-sm text-muted-foreground sm:text-base">
            Recognizing top student contributors sharing verified campus
            reviews, suggestions, and helpful answers.
          </p>
        </div>

        <Tabs
          value={category}
          onValueChange={(value) => {
            if (typeof value === "string") {
              void setLeaderboardParams({
                tab:
                  value === "reputation"
                    ? null
                    : (value as LeaderboardCategory),
              });
            }
          }}
        >
          <TabsList className="grid grid-cols-4">
            <TabsTrigger value="reputation">
              <Star className="size-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Points</span>
            </TabsTrigger>
            <TabsTrigger value="reviews">
              <TrendingUp className="size-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Reviews</span>
            </TabsTrigger>
            <TabsTrigger value="posts">
              <Trophy className="size-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Ideas</span>
            </TabsTrigger>
            <TabsTrigger value="comments">
              <MessageSquare className="size-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Comments</span>
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {ranked.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Trophy aria-hidden="true" />
            </EmptyMedia>
            <EmptyTitle>No ranked contributors yet</EmptyTitle>
            <EmptyDescription>
              Submit a university review or share a community suggestion to earn
              your first reputation points.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button
              render={<Link href="/account/uni">Browse Universities</Link>}
              nativeButton={false}
            />
          </EmptyContent>
        </Empty>
      ) : (
        <>
          {/* Top 3 Podium */}
          {topThree.length === 3 && (
            <div className="mx-auto grid w-full max-w-3xl grid-cols-3 items-end gap-3 sm:gap-6">
              {topThree.map((contributor, idx) => {
                const rankOrder = idx === 0 ? 1 : idx === 1 ? 0 : 2;
                const isFirst = rankOrder === 0;

                return (
                  <Card
                    key={contributor.id}
                    className={
                      isFirst
                        ? "border-primary/40 shadow-md"
                        : "border-border/80"
                    }
                  >
                    <CardContent className="flex flex-col items-center gap-2.5 pt-6 text-center">
                      <div className="relative">
                        <Avatar
                          className={
                            isFirst
                              ? "size-16 ring-2 ring-warning"
                              : "size-13 ring-2 ring-border"
                          }
                        >
                          <AvatarFallback>
                            {splitForInitials(contributor.name)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="absolute -right-1.5 -bottom-1.5">
                          <RankBadge index={rankOrder} />
                        </div>
                      </div>
                      <div className="min-w-0 max-w-full">
                        <p
                          dir="auto"
                          className="truncate text-sm font-semibold text-foreground"
                        >
                          {contributor.name}
                        </p>
                        <p className="text-xs text-muted-foreground tabular-nums">
                          {formatCount(contributor.metricValue)}{" "}
                          {metricLabel.toLowerCase()}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}

          {/* Full Standings DataTable */}
          <Card>
            <CardHeader className="border-b">
              <CardTitle className="text-base">Standings</CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <DataTable
                columns={columns}
                data={ranked}
                filterColumnId="name"
                filterPlaceholder="Filter contributors by name…"
                filterValue={filter}
                onFilterChange={(nextFilter) =>
                  void setLeaderboardParams(
                    { filter: nextFilter || null },
                    { limitUrlUpdates: throttle(150) },
                  )
                }
                emptyMessage="No contributors match your filter."
                getRowClassName={(row) =>
                  row.isSelf ? "bg-accent/50 hover:bg-accent/60" : undefined
                }
              />
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
