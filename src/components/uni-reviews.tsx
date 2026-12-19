"use client";

import { AlertCircle, CheckCircle2, Star, ThumbsUp } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { RatingGauge } from "@/components/ui/rating-gauge";
import { Skeleton } from "@/components/ui/skeleton";
import { StarRating } from "@/components/ui/star-rating";
import { useReviews } from "@/hooks/useReviews";
import { formatCountLabel, formatSafeDate, getInitials } from "@/lib/utils";
import { ReviewForm } from "./review-form";

export function UniReviews({ universityId }: { universityId: string }) {
  const { data: reviews, isLoading, isError } = useReviews(universityId);

  return (
    <div className="flex flex-col gap-6">
      <ReviewForm universityId={universityId} />

      <div className="flex flex-col gap-4">
        {isLoading &&
          ["a", "b"].map((key) => (
            <Card key={`review-skeleton-${key}`}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-4 w-24" />
                </div>
              </CardHeader>
              <CardContent>
                <Skeleton className="h-14 w-full" />
              </CardContent>
            </Card>
          ))}

        {isError && (
          <Alert variant="destructive">
            <AlertCircle aria-hidden="true" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>
              Failed to load reviews. Please try again later.
            </AlertDescription>
          </Alert>
        )}

        {!isLoading && !isError && reviews?.length === 0 && (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Star aria-hidden="true" />
              </EmptyMedia>
              <EmptyTitle>No reviews yet</EmptyTitle>
              <EmptyDescription>
                Be the first student to share a review for this university.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}

        {!isLoading &&
          !isError &&
          reviews?.map((review) => {
            const authorHandle = review.users.email.split("@")[0] || "Student";
            return (
              <Card
                key={review.id}
                className="transition-[border-color,box-shadow] duration-150 hover:border-primary/35 hover:shadow-sm"
              >
                <CardHeader>
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex min-w-0 items-center gap-3">
                      <Avatar>
                        <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                          {getInitials(undefined, undefined, authorHandle)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            dir="auto"
                            className="text-sm font-semibold text-foreground wrap-anywhere"
                          >
                            {authorHandle}
                          </span>
                          <Badge
                            variant="secondary"
                            className="gap-1 px-1.5 py-0 text-[11px] font-medium"
                          >
                            <CheckCircle2
                              className="size-3 text-success"
                              aria-hidden="true"
                            />
                            Verified
                          </Badge>
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-2">
                          <StarRating rating={review.rating} />
                          <span className="text-xs text-muted-foreground">
                            {formatSafeDate(review.created_at)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <RatingGauge
                      value={review.rating}
                      size="sm"
                      showLabel={false}
                      showEmoji={true}
                      className="shrink-0"
                    />
                  </div>
                </CardHeader>
                <CardContent>
                  <p
                    dir="auto"
                    className="text-sm leading-relaxed text-muted-foreground wrap-anywhere"
                  >
                    {review.content}
                  </p>
                </CardContent>
                <CardFooter className="border-t pt-3">
                  <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground tabular-nums">
                    <ThumbsUp className="size-3.5" aria-hidden="true" />
                    {formatCountLabel(
                      review.votes ?? 0,
                      "helpful vote",
                      "helpful votes",
                      true,
                    )}
                  </span>
                </CardFooter>
              </Card>
            );
          })}
      </div>
    </div>
  );
}
