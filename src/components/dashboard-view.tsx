"use client";

import {
  Activity,
  ArrowUpRight,
  Award,
  Bookmark,
  CheckCircle2,
  Circle,
  Compass,
  GraduationCap,
  MapPin,
  MessageSquare,
  Scale,
  Search,
  Sparkles,
  Star,
  Trophy,
} from "lucide-react";
import Link from "next/link";
import type * as React from "react";
import { useMemo, useState } from "react";
import { HeroSearchBox } from "@/components/hero-search-box";
import {
  getNextReputationTier,
  ReputationBadge,
} from "@/components/reputation-badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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
import {
  SentimentMeter,
  type SentimentSegment,
} from "@/components/ui/sentiment-meter";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type {
  DashboardActivityItem,
  DashboardContributorSpotlight,
  DashboardOverview,
  DashboardSavedUniversity,
  DashboardStats,
  DashboardUniversityItem,
} from "@/drizzle/queries/dashboard";
import { splitUserName } from "@/lib/auth/types";
import {
  getCampusTierId,
  SENTIMENT_TIER_MAP,
  type SentimentTierId,
} from "@/lib/sentiment-tiers";
import {
  cn,
  formatCount,
  formatCountLabel,
  formatRating,
  getInitials,
} from "@/lib/utils";

export type {
  DashboardActivityItem,
  DashboardContributorSpotlight,
  DashboardOverview,
  DashboardSavedUniversity,
  DashboardStats,
  DashboardUniversityItem,
};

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

function splitForInitials(name: string): string {
  const { firstName, lastName } = splitUserName(name);
  return getInitials(firstName, lastName, name);
}

export function DashboardView({
  quickActions = defaultQuickActions,
  stats,
  overview,
  topContributors,
  recentActivity,
  universities,
  savedUniversities = [],
}: {
  quickActions?: DashboardAction[];
  stats?: DashboardStats;
  overview?: DashboardOverview;
  topContributors?: DashboardContributorSpotlight[];
  recentActivity: DashboardActivityItem[];
  universities: DashboardUniversityItem[];
  savedUniversities?: DashboardSavedUniversity[];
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
  const tierProgress = stats
    ? getNextReputationTier(stats.myReputationPoints)
    : null;
  const maxRegionCampuses =
    overview && overview.regions.length > 0
      ? Math.max(...overview.regions.map((r) => r.campusCount), 1)
      : 1;

  const loopSteps = stats
    ? [
        {
          label: "Write a campus review",
          points: "+25 pts",
          done: stats.myReviewsCount > 0,
          href: "/account/uni",
        },
        {
          label: "Propose a community idea",
          points: "+15 pts",
          done: stats.myPostsCount > 0,
          href: "/account/suggest",
        },
        {
          label: "Reply in a thread",
          points: "+10 pts",
          done: stats.myCommentsCount > 0,
          href: "/account/suggest",
        },
      ]
    : [];

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-8 p-4 sm:p-6 lg:p-8">
      {/* Header & Single-Row Quick Actions */}
      <div className="flex flex-col justify-between gap-4 border-b pb-6 lg:flex-row lg:items-end">
        <div className="flex min-w-0 flex-col gap-1.5">
          <h1 className="text-balance text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Campus Dashboard
          </h1>
          <p className="max-w-[60ch] text-pretty text-sm text-muted-foreground sm:text-base">
            Track live campus reviews, regional ratings, student suggestions,
            and your community reputation in one workspace.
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

        {/* Quick Campus Search Card */}
        <Card className="py-4">
          <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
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
          </CardContent>
        </Card>
      </div>

      {/* Concept & Design Overview Grid */}
      {(overview || stats) && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Platform Rating Pulse */}
          {overview && (
            <Card className="lg:col-span-4">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Sparkles
                    className="size-4 text-primary"
                    aria-hidden="true"
                  />
                  <h2>Campus Rating Pulse</h2>
                </CardTitle>
                <CardDescription>
                  Composite sentiment across{" "}
                  {formatCount(stats?.totalUniversities ?? 0)} indexed
                  universities.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-1 flex-col justify-between gap-4">
                <div className="flex items-center justify-center rounded-xl border border-border/60 bg-muted/25 p-4">
                  <SentimentMeter
                    unitLabel="Reviews"
                    segments={overview.sentimentTiers.map<SentimentSegment>(
                      (tier) => {
                        const config =
                          SENTIMENT_TIER_MAP[tier.id as SentimentTierId];
                        return {
                          id: tier.id,
                          label: tier.label,
                          count: tier.count,
                          color: config?.color ?? "var(--primary)",
                          textClass: config?.textClass ?? "text-primary",
                        };
                      },
                    )}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-lg border border-border/70 bg-muted/20 px-3 py-2.5">
                    <p className="text-xs text-muted-foreground">
                      Average Rating
                    </p>
                    <p className="mt-0.5 text-lg font-semibold text-foreground tabular-nums">
                      {formatRating(overview.platformAverageRating)} / 5
                    </p>
                  </div>
                  <div className="rounded-lg border border-border/70 bg-muted/20 px-3 py-2.5">
                    <p className="text-xs text-muted-foreground">
                      Featured Campuses
                    </p>
                    <p className="mt-0.5 text-lg font-semibold text-foreground tabular-nums">
                      {formatCount(overview.featuredCount)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Regional Hubs Breakdown */}
          {overview && (
            <Card className="lg:col-span-4">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Compass className="size-4 text-primary" aria-hidden="true" />
                  <h2>Academic Hubs</h2>
                </CardTitle>
                <CardDescription>
                  Click a hub to filter campuses and ratings by region.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                {overview.regions.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    Regional data will appear as campuses are indexed.
                  </p>
                ) : (
                  overview.regions.map((item) => {
                    const ratio = Math.max(
                      0.14,
                      item.campusCount / maxRegionCampuses,
                    );
                    return (
                      <Link
                        key={item.region}
                        href={`/account/uni?query=${encodeURIComponent(item.region)}`}
                        className="group flex flex-col gap-1.5 rounded-lg p-2 -mx-2 transition-colors duration-150 ease-out hover:bg-muted/60 focus-visible:outline-2 focus-visible:outline-ring active:scale-[0.99]"
                      >
                        <div className="flex items-center justify-between gap-2 text-sm">
                          <span
                            dir="auto"
                            className="flex min-w-0 items-center gap-1.5 font-medium text-foreground transition-colors group-hover:text-primary"
                          >
                            <MapPin
                              className="size-3.5 shrink-0 text-muted-foreground"
                              aria-hidden="true"
                            />
                            <span className="truncate">{item.region}</span>
                          </span>
                          <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                            {formatCountLabel(
                              item.campusCount,
                              "campus",
                              "campuses",
                            )}{" "}
                            ·{" "}
                            <span className="font-semibold text-foreground">
                              {formatRating(item.averageRating)}
                            </span>
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                          <div
                            className="h-full w-full origin-left rounded-full bg-primary transition-transform duration-300 ease-out"
                            style={{ transform: `scaleX(${ratio})` }}
                          />
                        </div>
                      </Link>
                    );
                  })
                )}
              </CardContent>
            </Card>
          )}

          {/* Contribution Loop & Community Leaders */}
          {stats && tierProgress && (
            <Card className="lg:col-span-4">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Trophy className="size-4 text-primary" aria-hidden="true" />
                  <h2>Contribution Loop</h2>
                </CardTitle>
                <CardDescription>
                  {tierProgress.nextLabel ? (
                    <span className="tabular-nums">
                      Earn {formatCount(tierProgress.pointsRemaining)} more pts
                      to reach {tierProgress.nextIcon} {tierProgress.nextLabel}.
                    </span>
                  ) : (
                    "Highest contributor tier unlocked."
                  )}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                {/* GPU-accelerated tier progress bar */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-xs text-muted-foreground tabular-nums">
                    <span>Tier progress</span>
                    <span>{tierProgress.progressPercent}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full w-full origin-left rounded-full bg-primary transition-transform duration-300 ease-out"
                      style={{
                        transform: `scaleX(${Math.max(0.04, tierProgress.progressPercent / 100)})`,
                      }}
                    />
                  </div>
                </div>

                {/* Contribution milestones */}
                <div className="flex flex-col gap-1.5">
                  {loopSteps.map((step) => (
                    <Link
                      key={step.label}
                      href={step.href}
                      className="group flex items-center justify-between gap-2 rounded-lg border border-border/60 px-3 py-2 text-sm transition-[border-color,background-color,transform] duration-150 ease-out hover:border-primary/40 hover:bg-muted/40 active:scale-[0.99]"
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        {step.done ? (
                          <CheckCircle2
                            className="size-4 shrink-0 text-success"
                            aria-hidden="true"
                          />
                        ) : (
                          <Circle
                            className="size-4 shrink-0 text-muted-foreground/50"
                            aria-hidden="true"
                          />
                        )}
                        <span
                          className={cn(
                            "truncate",
                            step.done
                              ? "text-muted-foreground line-through"
                              : "font-medium text-foreground group-hover:text-primary",
                          )}
                        >
                          {step.label}
                        </span>
                      </span>
                      <Badge
                        variant={step.done ? "secondary" : "outline"}
                        className="shrink-0 tabular-nums"
                      >
                        {step.points}
                      </Badge>
                    </Link>
                  ))}
                </div>

                {topContributors && topContributors.length > 0 && (
                  <>
                    <Separator />
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-muted-foreground">
                          Top Contributors
                        </span>
                        <Link
                          href="/account/leaderboard"
                          className="text-xs font-medium text-primary hover:underline"
                        >
                          Full standings
                        </Link>
                      </div>
                      <div className="flex flex-col gap-2">
                        {topContributors.map((leader) => (
                          <div
                            key={leader.id}
                            className="flex items-center justify-between gap-2 text-sm"
                          >
                            <div className="flex min-w-0 items-center gap-2">
                              <Avatar className="size-7 shrink-0">
                                <AvatarFallback className="text-[11px]">
                                  {splitForInitials(leader.name)}
                                </AvatarFallback>
                              </Avatar>
                              <span
                                dir="auto"
                                className="truncate font-medium text-foreground"
                              >
                                {leader.name}
                                {leader.isSelf ? " (You)" : ""}
                              </span>
                            </div>
                            <span className="shrink-0 text-xs font-semibold text-primary tabular-nums">
                              {formatCount(leader.points)} pts
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      )}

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
                          className="group flex flex-col gap-1.5 rounded-lg border border-border p-4 transition-[border-color,box-shadow,transform] duration-150 ease-out hover:border-primary/40 hover:shadow-xs focus-visible:outline-2 focus-visible:outline-ring active:scale-[0.985] [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-0.5"
                        >
                          {cardInner}
                        </Link>
                      );
                    }

                    return (
                      <div
                        key={uni.universityId ?? uni.name}
                        className="group flex flex-col gap-1.5 rounded-lg border border-border p-4 transition-[border-color,box-shadow] duration-150 ease-out hover:border-primary/40 hover:shadow-xs"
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

      {/* Saved Campuses Shortlist */}
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Bookmark className="size-4 text-primary" aria-hidden="true" />
              <h2>Saved Campuses</h2>
            </CardTitle>
            <CardDescription>
              Your private bookmarked shortlist synced across the directory.
            </CardDescription>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {savedUniversities.length >= 2 && (
              <Button
                size="sm"
                variant="outline"
                render={
                  <Link
                    href={`/account/compare?ids=${savedUniversities
                      .slice(0, 3)
                      .map((u) => u.universityId)
                      .join(",")}`}
                  />
                }
                nativeButton={false}
              >
                <Scale data-icon="inline-start" aria-hidden="true" />
                Compare Saved
              </Button>
            )}
            <Button
              size="sm"
              variant="ghost"
              render={<Link href="/account/uni?saved=true" />}
              nativeButton={false}
            >
              Manage shortlist
              <ArrowUpRight data-icon="inline-end" aria-hidden="true" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {savedUniversities.length === 0 ? (
            <Empty className="bg-muted/20 py-6">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Bookmark aria-hidden="true" />
                </EmptyMedia>
                <EmptyTitle>No saved campuses yet</EmptyTitle>
                <EmptyDescription>
                  Tap the bookmark icon on any university card to pin your
                  shortlist here.
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button
                  size="sm"
                  variant="outline"
                  render={<Link href="/account/uni" />}
                  nativeButton={false}
                >
                  Browse Universities
                </Button>
              </EmptyContent>
            </Empty>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {savedUniversities.map((uni) => {
                const tier = SENTIMENT_TIER_MAP[getCampusTierId(uni.rating)];
                return (
                  <Link
                    key={uni.universityId}
                    href={`/account/uni/${uni.universityId}`}
                    className="group flex flex-col gap-2 rounded-lg border border-border p-4 transition-[border-color,box-shadow,transform] duration-150 ease-out hover:border-primary/40 hover:shadow-xs focus-visible:outline-2 focus-visible:outline-ring active:scale-[0.985]"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3
                        dir="auto"
                        className="line-clamp-2 min-w-0 flex-1 text-sm font-semibold text-foreground wrap-anywhere transition-colors group-hover:text-primary"
                      >
                        {uni.title}
                      </h3>
                      {uni.rating > 0 && (
                        <Badge
                          variant="outline"
                          className="shrink-0 gap-1 text-[11px] tabular-nums"
                        >
                          <span
                            aria-hidden="true"
                            className="size-1.5 rounded-full"
                            style={{ backgroundColor: tier.color }}
                          />
                          {tier.label}
                        </Badge>
                      )}
                    </div>
                    <p className="flex items-center gap-1 text-xs text-muted-foreground">
                      <MapPin className="size-3 shrink-0" aria-hidden="true" />
                      <span dir="auto" className="truncate">
                        {uni.region}, {uni.country}
                      </span>
                    </p>
                  </Link>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
