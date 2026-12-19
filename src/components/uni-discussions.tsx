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
    <div className="flex flex-col gap-8">
      <PostForm universityId={universityId} />

      <div className="flex flex-col gap-4">
        {isLoading && <Skeleton className="h-[195px] w-full rounded-xl" />}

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
          <Empty className="bg-card/50">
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
          posts?.map((post) => {
            const authorHandle =
              post.users.email?.split("@")[0]?.trim() || "student";

            return (
              <Card
                key={post.id}
                className="transition-[border-color,box-shadow] duration-150 ease-out hover:border-primary/35 hover:shadow-sm"
              >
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
                <CardFooter className="flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                  <span dir="auto" className="min-w-0 truncate">
                    @{authorHandle}
                  </span>
                  <div className="flex shrink-0 items-center gap-3">
                    <Badge variant="secondary" className="tabular-nums">
                      {formatCountLabel(post.vote_count, "vote", "votes", true)}
                    </Badge>
                    <span>{formatSafeDate(post.created_at)}</span>
                  </div>
                </CardFooter>
              </Card>
            );
          })}
      </div>
    </div>
  );
}
