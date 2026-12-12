"use client";

import { AlertCircle, Star } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { StarRating } from "@/components/ui/star-rating";
import { useReviews } from "@/hooks/useReviews";
import { formatSafeDate } from "@/lib/utils";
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
          reviews?.map((review) => (
            <Card key={review.id}>
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-3">
                    <StarRating rating={review.rating} />
                    <span
                      dir="auto"
                      className="min-w-0 text-sm font-medium text-foreground wrap-anywhere"
                    >
                      {review.users.email.split("@")[0]}
                    </span>
                  </div>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {formatSafeDate(review.created_at)}
                  </span>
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
            </Card>
          ))}
      </div>
    </div>
  );
}
