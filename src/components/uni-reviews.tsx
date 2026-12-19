"use client";

import { AlertCircle, CheckCircle2, Star, ThumbsUp } from "lucide-react";
import { useMemo } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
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
import {
  SentimentMeter,
  type SentimentSegment,
} from "@/components/ui/sentiment-meter";
import { Skeleton } from "@/components/ui/skeleton";
import { StarRating } from "@/components/ui/star-rating";
import { useReviews } from "@/hooks/useReviews";
import {
  getReviewTierId,
  SENTIMENT_TIER_MAP,
  SENTIMENT_TIERS,
  type SentimentTierId,
} from "@/lib/sentiment-tiers";
import {
  formatCountLabel,
  formatRating,
  formatSafeDate,
  getInitials,
} from "@/lib/utils";
import { ReviewForm } from "./review-form";

export function UniReviews({
  universityId,
  universityTitle,
}: {
  universityId: string;
  universityTitle?: string;
}) {
  const { data: reviews, isLoading, isError } = useReviews(universityId);

  const meterSegments = useMemo<SentimentSegment[]>(() => {
    const counts: Record<SentimentTierId, number> = {
      skip: 0,
      mixed: 0,
      "go-for-it": 0,
      "top-pick": 0,
    };

    if (reviews) {
      for (const review of reviews) {
        const tierId = getReviewTierId(review.rating);
        counts[tierId] += 1;
      }
    }

    return SENTIMENT_TIERS.map((tier) => ({
      id: tier.id,
      label: tier.label,
      count: counts[tier.id],
      color: tier.color,
      textClass: tier.textClass,
    }));
  }, [reviews]);

  return (
    <div className="flex flex-col gap-8">
      {/* Campus Sentiment Meter */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">
            <h2>Campus Meter</h2>
          </CardTitle>
          <CardDescription>
            {universityTitle
              ? `Live student verdict breakdown for ${universityTitle}.`
              : "Live student verdict breakdown across verified reviews."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="mx-auto max-w-md">
              <div className="flex w-full flex-col items-center justify-between gap-4">
                <Skeleton className="h-[146px] w-[260px] rounded-t-full" />
                <div className="grid w-full grid-cols-2 gap-1.5">
                  {["m1", "m2", "m3", "m4"].map((key) => (
                    <Skeleton
                      key={key}
                      className="h-[30px] w-full rounded-lg"
                    />
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-md">
              <SentimentMeter unitLabel="Votes" segments={meterSegments} />
            </div>
          )}
        </CardContent>
      </Card>

      <ReviewForm universityId={universityId} />

      <div className="flex flex-col gap-4">
        {isLoading && <Skeleton className="h-[195px] w-full rounded-xl" />}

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
          <Empty className="bg-card/50">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Star aria-hidden="true" />
              </EmptyMedia>
              <EmptyTitle>No reviews yet</EmptyTitle>
              <EmptyDescription>
                Be the first student to share a verdict for this university.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}

        {!isLoading &&
          !isError &&
          reviews?.map((review) => {
            const authorHandle = review.users.email.split("@")[0] || "Student";
            const tier = SENTIMENT_TIER_MAP[getReviewTierId(review.rating)];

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

                    <Badge
                      variant="outline"
                      className="shrink-0 gap-1.5 tabular-nums"
                    >
                      <span
                        aria-hidden="true"
                        className="size-2 rounded-full"
                        style={{ backgroundColor: tier.color }}
                      />
                      <span>{tier.label}</span>
                      <span className="text-muted-foreground">
                        · {formatRating(review.rating)}
                      </span>
                    </Badge>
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
