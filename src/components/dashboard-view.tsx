import {
  Activity,
  ArrowUpRight,
  GraduationCap,
  MessageSquare,
  Search,
  Star,
  Trophy,
} from "lucide-react";
import Link from "next/link";
import type * as React from "react";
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
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { formatCountLabel, formatRating } from "@/lib/utils";

type ButtonVariant = React.ComponentProps<typeof Button>["variant"];

export interface DashboardAction {
  icon: React.ReactNode;
  text: string;
  href: string;
  variant: ButtonVariant;
}

export interface DashboardActivityItem {
  text: string;
  time: string;
  type: string;
}

export interface DashboardUniversityItem {
  name: string;
  rating: number;
  reviews: number;
}

export const defaultQuickActions: DashboardAction[] = [
  {
    icon: <Search data-icon="inline-start" aria-hidden="true" />,
    text: "Browse Universities",
    href: "/account/uni",
    variant: "default",
  },
  {
    icon: <MessageSquare data-icon="inline-start" aria-hidden="true" />,
    text: "Community Suggestions",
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

export function DashboardView({
  quickActions = defaultQuickActions,
  recentActivity,
  universities,
}: {
  quickActions?: DashboardAction[];
  recentActivity: DashboardActivityItem[];
  universities: DashboardUniversityItem[];
}) {
  const visibleActivity = recentActivity.slice(0, MAX_RECENT_ACTIVITY);
  const visibleUniversities = universities.slice(0, MAX_TRENDING_UNIVERSITIES);

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-8 p-4 sm:p-6 lg:p-8">
      {/* Header & Quick Actions */}
      <div className="flex flex-col justify-between gap-4 border-b pb-6 md:flex-row md:items-end">
        <div className="flex flex-col gap-1.5">
          <h1 className="text-balance text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Campus Dashboard
          </h1>
          <p className="max-w-[60ch] text-pretty text-sm text-muted-foreground sm:text-base">
            Track recent activity across university reviews, discussions, and
            top-rated campuses.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {quickActions.map((action) => (
            <Button
              key={action.text}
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

      {/* Recent Activity & Trending Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Recent Activity */}
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle className="text-lg">Recent Activity</CardTitle>
            <CardDescription>
              Highlights across reviews and discussions.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-1">
            {visibleActivity.length === 0 ? (
              <Empty>
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <Activity aria-hidden="true" />
                  </EmptyMedia>
                  <EmptyTitle>No recent activity</EmptyTitle>
                  <EmptyDescription>
                    Activity from your reviews and threads will appear here.
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            ) : (
              <>
                {visibleActivity.map((activity, idx) => (
                  <div
                    key={`${activity.type}-${activity.time}-${idx}`}
                    className="group flex items-start justify-between gap-3 rounded-lg border-b border-border/60 p-2.5 transition-colors last:border-b-0 hover:bg-muted/60"
                  >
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
                  </div>
                ))}
                {recentActivity.length > MAX_RECENT_ACTIVITY && (
                  <p className="pt-2 text-xs text-muted-foreground tabular-nums">
                    Showing {visibleActivity.length} of{" "}
                    {recentActivity.length.toLocaleString()} updates
                  </p>
                )}
              </>
            )}
          </CardContent>
        </Card>

        {/* Trending Universities */}
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle className="text-lg">Trending Universities</CardTitle>
            <CardDescription>
              Most-reviewed institutions across the student community.
            </CardDescription>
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
                  {visibleUniversities.map((uni) => (
                    <div
                      key={uni.name}
                      className="group flex flex-col gap-1.5 rounded-lg border border-border p-4 transition-[border-color,box-shadow] duration-150 hover:border-primary/40 hover:shadow-xs"
                    >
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
                      <p className="text-sm text-muted-foreground tabular-nums">
                        {formatCountLabel(
                          uni.reviews,
                          "review",
                          "reviews",
                          true,
                        )}
                      </p>
                    </div>
                  ))}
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
