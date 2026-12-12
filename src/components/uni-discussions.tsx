"use client";

import { AlertCircle, MessageSquare } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardFooter,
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
import { Skeleton } from "@/components/ui/skeleton";
import { useDiscussions } from "@/hooks/useDiscussions";
import { formatCountLabel, formatSafeDate } from "@/lib/utils";
import { PostForm } from "./post-form";

export function Discussions({ universityId }: { universityId: string }) {
  const { data: posts, isLoading, isError } = useDiscussions(universityId);

  return (
    <div className="flex flex-col gap-6">
      <PostForm universityId={universityId} />

      <div className="flex flex-col gap-4">
        {isLoading &&
          ["a", "b"].map((key) => (
            <Card key={`discussion-skeleton-${key}`}>
              <CardHeader>
                <Skeleton className="h-5 w-1/2" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-12 w-full" />
              </CardContent>
            </Card>
          ))}

        {isError && (
          <Alert variant="destructive">
            <AlertCircle aria-hidden="true" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>
              Failed to load discussions. Please try again later.
            </AlertDescription>
          </Alert>
        )}

        {!isLoading && !isError && posts?.length === 0 && (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <MessageSquare aria-hidden="true" />
              </EmptyMedia>
              <EmptyTitle>No discussions yet</EmptyTitle>
              <EmptyDescription>
                Start a new discussion to ask questions or connect with peers.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}

        {!isLoading &&
          !isError &&
          posts?.map((post) => (
            <Card key={post.id}>
              <CardHeader>
                <CardTitle
                  dir="auto"
                  className="text-base leading-snug wrap-anywhere"
                >
                  {post.title}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p
                  dir="auto"
                  className="text-sm leading-relaxed text-muted-foreground wrap-anywhere"
                >
                  {post.content}
                </p>
              </CardContent>
              <CardFooter className="flex-wrap justify-between gap-2 text-xs text-muted-foreground">
                <span dir="auto" className="min-w-0 wrap-anywhere">
                  {post.users.email.split("@")[0]}
                </span>
                <div className="flex shrink-0 items-center gap-3">
                  <Badge variant="secondary" className="tabular-nums">
                    {formatCountLabel(post.vote_count, "vote", "votes", true)}
                  </Badge>
                  <span>{formatSafeDate(post.created_at)}</span>
                </div>
              </CardFooter>
            </Card>
          ))}
      </div>
    </div>
  );
}
