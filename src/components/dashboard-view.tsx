import {
  ArrowUpRight,
  MessageSquare,
  Pencil,
  Search,
  Star,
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
    icon: <Search data-icon="inline-start" />,
    text: "Browse Universities",
    href: "/account/uni",
    variant: "default",
  },
  {
    icon: <Pencil data-icon="inline-start" />,
    text: "Write a Review",
    href: "/account/uni",
    variant: "outline",
  },
  {
    icon: <MessageSquare data-icon="inline-start" />,
    text: "Community Suggestions",
    href: "/account/suggest",
    variant: "outline",
  },
];

export function DashboardView({
  quickActions = defaultQuickActions,
  recentActivity,
  universities,
}: {
  quickActions?: DashboardAction[];
  recentActivity: DashboardActivityItem[];
  universities: DashboardUniversityItem[];
}) {
  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 p-4 sm:p-6 lg:p-8">
      {/* Welcome Card */}
      <Card>
        <CardHeader>
          <Badge variant="secondary" className="mb-1">
            Welcome Back
          </Badge>
          <CardTitle className="text-2xl sm:text-3xl">
            Real Insights, Right Choice:{" "}
            <span className="text-primary">
              Your Guide to the Perfect University Experience
            </span>
          </CardTitle>
          <CardDescription className="max-w-3xl text-base">
            Join thousands of students sharing authentic experiences and making
            informed decisions about their academic journey.
          </CardDescription>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Quick Actions</CardTitle>
            <CardDescription>
              Jump directly to university discovery or community feedback.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {quickActions.map((action) => (
              <Button
                key={action.text}
                variant={action.variant}
                render={<Link href={action.href} />}
                nativeButton={false}
                className="w-full justify-start"
              >
                {action.icon}
                {action.text}
                <ArrowUpRight data-icon="inline-end" className="ml-auto" />
              </Button>
            ))}
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Recent Activity</CardTitle>
            <CardDescription>
              Highlights across reviews and discussions.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-1">
            {recentActivity.map((activity) => (
              <div
                key={`${activity.type}-${activity.time}-${activity.text}`}
                className="group flex items-center justify-between gap-3 rounded-lg border-b border-border/60 p-2.5 transition-colors last:border-b-0 hover:bg-muted/60"
              >
                <span className="text-sm text-foreground transition-colors group-hover:text-primary">
                  {activity.text}
                </span>
                <Badge variant="secondary">{activity.time}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Trending Universities */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Trending Universities</CardTitle>
          <CardDescription>
            Most-reviewed institutions across the student community.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
            {universities.map((uni) => (
              <div
                key={uni.name}
                className="group flex flex-col gap-1.5 rounded-lg border border-border p-4 transition-all duration-200 hover:border-primary/40 hover:shadow-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-medium transition-colors group-hover:text-primary">
                    {uni.name}
                  </h3>
                  <div className="flex items-center gap-1 text-warning">
                    <Star className="size-4 fill-current" />
                    <span className="text-sm font-medium text-foreground">
                      {uni.rating}
                    </span>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">
                  {uni.reviews.toLocaleString()} reviews
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
