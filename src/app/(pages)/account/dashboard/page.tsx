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

const quickActions: Array<{
  icon: React.ReactNode;
  text: string;
  href: string;
  variant: ButtonVariant;
}> = [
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

const recentActivity = [
  {
    text: "Your review of MIT was upvoted 12 times",
    time: "2h ago",
    type: "upvote",
  },
  {
    text: "John reviewed Stanford University",
    time: "2h ago",
    type: "review",
  },
  {
    text: "New discussion: 'Best CS programs in the US'",
    time: "2h ago",
    type: "discussion",
  },
  {
    text: "Sarah commented on your review",
    time: "2h ago",
    type: "comment",
  },
  {
    text: "New reply to your Stanford discussion thread",
    time: "5h ago",
    type: "reply",
  },
  {
    text: "Your question about Harvard received 3 answers",
    time: "1d ago",
    type: "answer",
  },
];

const universities = [
  { name: "Harvard", rating: 4.8, reviews: 1250 },
  { name: "MIT", rating: 4.9, reviews: 980 },
  { name: "Stanford", rating: 4.7, reviews: 890 },
  { name: "Oxford", rating: 4.6, reviews: 760 },
  { name: "Cambridge", rating: 4.7, reviews: 850 },
  { name: "Yale", rating: 4.5, reviews: 720 },
];

export default function Dashboard() {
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
