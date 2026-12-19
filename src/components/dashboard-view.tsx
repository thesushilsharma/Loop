"use client";

import {
  Activity,
  ArrowUpRight,
  Award,
  GraduationCap,
  MapPin,
  MessageSquare,
  Search,
  Star,
  Trophy,
} from "lucide-react";
import Link from "next/link";
import type * as React from "react";
import { useMemo, useState } from "react";
import { HeroSearchBox } from "@/components/hero-search-box";
import { ReputationBadge } from "@/components/reputation-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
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
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type {
  DashboardActivityItem,
  DashboardStats,
  DashboardUniversityItem,
} from "@/drizzle/queries/dashboard";
import { formatCount, formatCountLabel, formatRating } from "@/lib/utils";

export type { DashboardActivityItem, DashboardStats, DashboardUniversityItem };

type ButtonVariant = React.ComponentProps<typeof Button>["variant"];

export interface DashboardAction {
  icon: React.ReactNode;
  text: string;
  href: string;
  variant: ButtonVariant;
}

export const defaultQuickActions: DashboardAction[] = [
  {
    icon: <Search data-icon="inline-start" aria-hidden="true" />,
    text: "Universities",
    href: "/account/uni",
    variant: "default",
  },
  {
    icon: <MessageSquare data-icon="inline-start" aria-hidden="true" />,
    text: "Suggestions",
    href: "/account/suggest",
    variant: "outline",
  },
  {
    icon: <Trophy data-icon="inline-start" aria-hidden="true" />,
    text: "Leaderboard",
    href: "/account/leaderboard",
    variant: "outline",
  },
];

const MAX_RECENT_ACTIVITY = 8;
const MAX_TRENDING_UNIVERSITIES = 9;

type ActivityFilter = "all" | "review" | "suggestion" | "comment";

export function DashboardView({
  quickActions = defaultQuickActions,
  stats,
  recentActivity,
  universities,
}: {
  quickActions?: DashboardAction[];
  stats?: DashboardStats;
  recentActivity: DashboardActivityItem[];
  universities: DashboardUniversityItem[];
}) {
  const [activityFilter, setActivityFilter] = useState<ActivityFilter>("all");

  const filteredActivity = useMemo(() => {
    const base =
      activityFilter === "all"
        ? recentActivity
        : recentActivity.filter((item) => {
            if (activityFilter === "suggestion") {
              return item.type === "suggestion" || item.type === "discussion";
            }
            if (activityFilter === "comment") {
              return (
                item.type === "comment" ||
                item.type === "reply" ||
                item.type === "answer"
              );
            }
            return item.type === activityFilter || item.type === "upvote";
          });
    return base.slice(0, MAX_RECENT_ACTIVITY);
  }, [recentActivity, activityFilter]);

  const visibleUniversities = universities.slice(0, MAX_TRENDING_UNIVERSITIES);

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-8 p-4 sm:p-6 lg:p-8">
      {/* Header & Single-Row Quick Actions */}
      <div className="flex flex-col justify-between gap-4 border-b pb-6 lg:flex-row lg:items-end">
        <div className="flex min-w-0 flex-col gap-1.5">
          <h1 className="text-balance text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Campus Dashboard
          </h1>
          <p className="max-w-[60ch] text-pretty text-sm text-muted-foreground sm:text-base">
            Track live campus reviews, student suggestions, and your community
            reputation in one workspace.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 lg:shrink-0 lg:flex-nowrap">
          {quickActions.map((action) => (
            <Button
              key={action.text}
              size="sm"
              variant={action.variant}
              render={<Link href={action.href} />}
              nativeButton={false}
            >
              {action.icon}
              <span>{action.text}</span>
              <ArrowUpRight data-icon="inline-end" aria-hidden="true" />
            </Button>
          ))}
        </div>
      </div>

      {/* Personal Student KPIs & Inline Campus Quick Search */}
      <div className="flex flex-col gap-5">
        {stats && (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <Card>
              <CardContent className="flex items-center justify-between gap-3">
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-medium text-muted-foreground">
                    Your Reviews
                  </span>
                  <span className="text-2xl font-bold text-foreground tabular-nums">
                    {formatCount(stats.myReviewsCount)}
                  </span>
                </div>
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                  <Star className="size-4" aria-hidden="true" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="flex items-center justify-between gap-3">
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-medium text-muted-foreground">
                    Your Ideas & Replies
                  </span>
                  <span className="text-2xl font-bold text-foreground tabular-nums">
                    {formatCount(stats.myPostsCount + stats.myCommentsCount)}
                  </span>
                </div>
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                  <MessageSquare className="size-4" aria-hidden="true" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 flex-col gap-1">
                  <span className="text-xs font-medium text-muted-foreground">
                    Reputation{stats.myRank ? ` · Rank #${stats.myRank}` : ""}
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-2xl font-bold text-foreground tabular-nums">
                      {formatCount(stats.myReputationPoints)}
                    </span>
                    <ReputationBadge
                      level={stats.myReputationLevel}
                      points={stats.myReputationPoints}
                      showPoints={false}
                      size="sm"
                    />
                  </div>
                </div>
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                  <Award className="size-4" aria-hidden="true" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="flex items-center justify-between gap-3">
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-medium text-muted-foreground">
                    Campuses Indexed
                  </span>
                  <span className="text-2xl font-bold text-foreground tabular-nums">
                    {formatCount(stats.totalUniversities)}
                  </span>
                </div>
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                  <GraduationCap className="size-4" aria-hidden="true" />
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Quick Campus Search */}
        <div className="flex flex-col gap-2 rounded-xl border bg-card p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-0.5">
            <span className="text-sm font-medium text-foreground">
              Jump to a university
            </span>
            <span className="text-xs text-muted-foreground">
              Search directly across campus profiles, locations, and student
              ratings.
            </span>
          </div>
          <HeroSearchBox />
        </div>
      </div>

      {/* Recent Activity & Trending Grid */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Recent Activity */}
        <Card className="lg:col-span-5">
          <CardHeader className="gap-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex flex-col gap-1">
                <CardTitle className="text-lg">
                  <h2>Recent Activity</h2>
                </CardTitle>
                <CardDescription>
                  Latest reviews, ideas, and replies across Loop.
                </CardDescription>
              </div>
              <Tabs
                value={activityFilter}
                onValueChange={(value) => {
                  if (typeof value === "string") {
                    setActivityFilter(value as ActivityFilter);
                  }
                }}
              >
                <TabsList className="h-8 p-0.5">
                  <TabsTrigger value="all" className="px-2.5 py-1 text-xs">
                    All
                  </TabsTrigger>
                  <TabsTrigger value="review" className="px-2.5 py-1 text-xs">
                    Reviews
                  </TabsTrigger>
                  <TabsTrigger
                    value="suggestion"
                    className="px-2.5 py-1 text-xs"
                  >
                    Ideas
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col gap-1">
            {filteredActivity.length === 0 ? (
              <Empty>
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <Activity aria-hidden="true" />
                  </EmptyMedia>
                  <EmptyTitle>No activity yet</EmptyTitle>
                  <EmptyDescription>
                    {activityFilter === "all"
                      ? "Leave a review or start a campus discussion to kick off the feed."
                      : "No recent updates match this filter yet."}
                  </EmptyDescription>
                </EmptyHeader>
                <EmptyContent>
                  <Button
                    size="sm"
                    variant="outline"
                    render={
                      <Link href="/account/uni">Explore Universities</Link>
                    }
                    nativeButton={false}
                  />
                </EmptyContent>
              </Empty>
            ) : (
              <>
                {filteredActivity.map((activity, idx) => {
                  const rowContent = (
                    <>
                      <span
                        dir="auto"
                        className="min-w-0 flex-1 text-sm text-foreground wrap-anywhere transition-colors group-hover:text-primary"
                      >
                        {activity.text}
                      </span>
                      <Badge
                        variant="secondary"
                        className="shrink-0 tabular-nums"
                      >
                        {activity.time}
                      </Badge>
                    </>
                  );

                  if (activity.href) {
                    return (
                      <Link
                        key={`${activity.type}-${activity.time}-${idx}`}
                        href={activity.href}
                        className="group flex items-start justify-between gap-3 rounded-lg border-b border-border/60 p-2.5 transition-colors last:border-b-0 hover:bg-muted/60 focus-visible:outline-2 focus-visible:outline-ring"
                      >
                        {rowContent}
                      </Link>
                    );
                  }

                  return (
                    <div
                      key={`${activity.type}-${activity.time}-${idx}`}
                      className="group flex items-start justify-between gap-3 rounded-lg border-b border-border/60 p-2.5 transition-colors last:border-b-0 hover:bg-muted/60"
                    >
                      {rowContent}
                    </div>
                  );
                })}
                {recentActivity.length > MAX_RECENT_ACTIVITY && (
                  <p className="pt-2 text-xs text-muted-foreground tabular-nums">
                    Showing {filteredActivity.length} of{" "}
                    {recentActivity.length.toLocaleString()} updates
                  </p>
                )}
              </>
            )}
          </CardContent>
        </Card>

        {/* Trending Universities */}
        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row items-start justify-between gap-4">
            <div className="flex flex-col gap-1">
              <CardTitle className="text-lg">
                <h2>Trending Universities</h2>
              </CardTitle>
              <CardDescription>
                Most-reviewed institutions ordered by community engagement.
              </CardDescription>
            </div>
            <Button
              size="sm"
              variant="ghost"
              render={<Link href="/account/uni" />}
              nativeButton={false}
              className="shrink-0"
            >
              View all
              <ArrowUpRight data-icon="inline-end" aria-hidden="true" />
            </Button>
          </CardHeader>
          <CardContent>
            {visibleUniversities.length === 0 ? (
              <Empty>
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <GraduationCap aria-hidden="true" />
                  </EmptyMedia>
                  <EmptyTitle>No trending universities yet</EmptyTitle>
                  <EmptyDescription>
                    Browse the university directory to discover campuses and
                    leave a review.
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            ) : (
              <div className="flex flex-col gap-3">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {visibleUniversities.map((uni) => {
                    const cardInner = (
                      <>
                        <div className="flex items-start justify-between gap-2">
                          <h3
                            dir="auto"
                            className="min-w-0 flex-1 font-medium wrap-anywhere transition-colors group-hover:text-primary"
                          >
                            {uni.name}
                          </h3>
                          <div className="flex shrink-0 items-center gap-1 text-warning">
                            <Star
                              className="size-4 fill-current"
                              aria-hidden="true"
                            />
                            <span className="text-sm font-medium text-foreground tabular-nums">
                              {formatRating(uni.rating)}
                            </span>
                          </div>
                        </div>
                        {uni.region && (
                          <p className="flex items-center gap-1 text-xs text-muted-foreground">
                            <MapPin
                              className="size-3 shrink-0"
                              aria-hidden="true"
                            />
                            <span dir="auto" className="truncate">
                              {uni.region}
                            </span>
                          </p>
                        )}
                        <div className="mt-auto flex items-center justify-between gap-2 pt-1 text-xs text-muted-foreground tabular-nums">
                          <span>
                            {formatCountLabel(
                              uni.reviews,
                              "review",
                              "reviews",
                              true,
                            )}
                          </span>
                          {uni.featured && (
                            <Badge
                              variant="secondary"
                              className="px-1.5 py-0 text-[10px]"
                            >
                              Featured
                            </Badge>
                          )}
                        </div>
                      </>
                    );

                    if (uni.href) {
                      return (
                        <Link
                          key={uni.universityId ?? uni.name}
                          href={uni.href}
                          className="group flex flex-col gap-1.5 rounded-lg border border-border p-4 transition-[border-color,box-shadow] duration-150 hover:border-primary/40 hover:shadow-xs focus-visible:outline-2 focus-visible:outline-ring"
                        >
                          {cardInner}
                        </Link>
                      );
                    }

                    return (
                      <div
                        key={uni.universityId ?? uni.name}
                        className="group flex flex-col gap-1.5 rounded-lg border border-border p-4 transition-[border-color,box-shadow] duration-150 hover:border-primary/40 hover:shadow-xs"
                      >
                        {cardInner}
                      </div>
                    );
                  })}
                </div>
                {universities.length > MAX_TRENDING_UNIVERSITIES && (
                  <p className="text-xs text-muted-foreground tabular-nums">
                    Showing top {visibleUniversities.length} of{" "}
                    {universities.length.toLocaleString()} universities
                  </p>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
