"use client";

import {
  Award,
  Crown,
  Medal,
  MessageSquare,
  Star,
  TrendingUp,
  Trophy,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ReputationBadge } from "@/components/reputation-badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { formatCount, getInitials } from "@/lib/utils";

type LeaderboardCategory = "reputation" | "reviews" | "posts" | "comments";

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
      return "reviews";
    case "posts":
      return "suggestions";
    case "comments":
      return "comments";
    default:
      return "points";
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

export function LeaderboardView({
  contributors,
  currentUserId,
}: {
  contributors: LeaderboardContributor[];
  currentUserId: string;
}) {
  const [category, setCategory] = useState<LeaderboardCategory>("reputation");

  const ranked = useMemo(() => {
    return [...contributors].sort(
      (a, b) => getMetricValue(b, category) - getMetricValue(a, category),
    );
  }, [contributors, category]);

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
              setCategory(value as LeaderboardCategory);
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
                const metric = getMetricValue(contributor, category);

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
                          {formatCount(metric)} {getMetricLabel(category)}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}

          {/* Full Standings Table */}
          <Card>
            <CardHeader className="border-b">
              <CardTitle className="text-base">Standings</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b bg-muted/40 text-xs font-semibold text-muted-foreground uppercase">
                      <th className="px-4 py-3 sm:px-6">Rank</th>
                      <th className="px-4 py-3 sm:px-6">Contributor</th>
                      <th className="hidden px-4 py-3 sm:table-cell sm:px-6">
                        Tier
                      </th>
                      <th className="px-4 py-3 text-right sm:px-6">
                        {getMetricLabel(category)}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {ranked.map((contributor, index) => {
                      const isSelf = contributor.authId === currentUserId;
                      return (
                        <tr
                          key={contributor.id}
                          className={
                            isSelf
                              ? "bg-accent/50 transition-colors"
                              : "transition-colors hover:bg-muted/30"
                          }
                        >
                          <td className="px-4 py-3.5 sm:px-6">
                            <RankBadge index={index} />
                          </td>
                          <td className="px-4 py-3.5 sm:px-6">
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
                                  {isSelf && (
                                    <span className="ml-1.5 text-xs font-normal text-primary">
                                      (You)
                                    </span>
                                  )}
                                </p>
                                <p className="text-xs text-muted-foreground sm:hidden">
                                  {contributor.reputationLevel}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="hidden px-4 py-3.5 sm:table-cell sm:px-6">
                            <ReputationBadge
                              level={contributor.reputationLevel}
                              points={contributor.reputationPoints}
                              showPoints={false}
                              size="sm"
                            />
                          </td>
                          <td className="px-4 py-3.5 text-right text-sm font-semibold text-primary tabular-nums sm:px-6">
                            {formatCount(getMetricValue(contributor, category))}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
