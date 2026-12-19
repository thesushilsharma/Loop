"use client";

import { useQueryClient } from "@tanstack/react-query";
import { AlertCircle, CheckCircle2, Star, ThumbsUp, X } from "lucide-react";
import { useQueryStates } from "nuqs";
import { useMemo, useState } from "react";
import { deleteReview, toggleReviewHelpful } from "@/app/actions/reviews";
import type { UniversityReviewItem } from "@/app/actions/reviews.actions";
import { TopicChipSelector } from "@/components/topic-chip-selector";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { ConfirmDeleteButton } from "@/components/ui/confirm-delete-button";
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
import { Skeleton } from "@/components/ui/skeleton";
import { useReviews } from "@/hooks/useReviews";
import { CAMPUS_TOPIC_MAP, type CampusTopicId } from "@/lib/campus-topics";
import { type ReviewSortOption, reviewSearchParams } from "@/lib/search-params";
import {
  getReviewTierId,
  SENTIMENT_TIER_MAP,
  SENTIMENT_TIERS,
  type SentimentTierId,
} from "@/lib/sentiment-tiers";
import {
  cn,
  formatCountLabel,
  formatRating,
  formatSafeDate,
  getInitials,
} from "@/lib/utils";
import { ReviewForm } from "./review-form";

const SORT_LABELS: ReadonlyArray<{ id: ReviewSortOption; label: string }> = [
  { id: "recent", label: "Newest" },
  { id: "helpful", label: "Most Helpful" },
];

export function UniReviews({
  universityId,
  universityTitle,
}: {
  universityId: string;
  universityTitle?: string;
}) {
  const queryClient = useQueryClient();
  const { data: reviews, isLoading, isError } = useReviews(universityId);
  const [{ tier: activeTier, topic: activeTopic, sort }, setReviewQuery] =
    useQueryStates(reviewSearchParams);
  const [votingId, setVotingId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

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

  const filteredReviews = useMemo(() => {
    if (!reviews) return [];

    const filtered = reviews.filter((review) => {
      if (activeTier && getReviewTierId(review.rating) !== activeTier) {
        return false;
      }
      if (activeTopic && review.topic !== activeTopic) {
        return false;
      }
      return true;
    });

    if (sort === "helpful") {
      return [...filtered].sort((a, b) => b.votes - a.votes || b.id - a.id);
    }

    return filtered;
  }, [reviews, activeTier, activeTopic, sort]);

  const activeTierConfig = activeTier
    ? SENTIMENT_TIER_MAP[activeTier as SentimentTierId]
    : null;
  const activeTopicConfig = activeTopic
    ? CAMPUS_TOPIC_MAP[activeTopic as CampusTopicId]
    : null;

  const handleToggleHelpful = async (reviewId: number) => {
    if (votingId === reviewId) return;
    setActionError(null);
    setVotingId(reviewId);

    const queryKey = ["reviews", universityId];
    const previous = queryClient.getQueryData<UniversityReviewItem[]>(queryKey);

    queryClient.setQueryData<UniversityReviewItem[]>(queryKey, (current) =>
      current?.map((item) => {
        if (item.id !== reviewId) return item;
        const nextVoted = !item.hasVoted;
        return {
          ...item,
          hasVoted: nextVoted,
          votes: nextVoted ? item.votes + 1 : Math.max(0, item.votes - 1),
        };
      }),
    );

    try {
      const result = await toggleReviewHelpful(reviewId);
      if (!result.success) {
        if (previous) {
          queryClient.setQueryData(queryKey, previous);
        }
        setActionError(result.error ?? "Failed to update helpful vote");
        return;
      }

      await queryClient.invalidateQueries({ queryKey });
    } catch {
      if (previous) {
        queryClient.setQueryData(queryKey, previous);
      }
      setActionError("Failed to update helpful vote");
    } finally {
      setVotingId(null);
    }
  };

  const handleDeleteReview = async (reviewId: number) => {
    setActionError(null);
    setDeletingId(reviewId);

    try {
      const result = await deleteReview(reviewId);
      if (!result.success) {
        setActionError(result.error ?? "Failed to delete review");
        return;
      }

      await queryClient.invalidateQueries({
        queryKey: ["reviews", universityId],
      });
    } catch {
      setActionError("Failed to delete review");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="flex flex-col gap-8">
      {/* Campus Sentiment Meter */}
      <Card>
        <CardHeader>
          <h2 className="text-lg leading-none font-semibold tracking-tight">
            Campus Meter
          </h2>
          <CardDescription>
            {universityTitle
              ? `Live student verdict breakdown for ${universityTitle}. Select a tier to filter reviews.`
              : "Live student verdict breakdown across verified reviews. Select a tier to filter."}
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
              <SentimentMeter
                unitLabel="Votes"
                segments={meterSegments}
                selectedId={activeTier}
                onSelectSegment={(id) => {
                  void setReviewQuery({
                    tier: (id as SentimentTierId | null) ?? null,
                  });
                }}
              />
            </div>
          )}
        </CardContent>
      </Card>

      <ReviewForm universityId={universityId} />

      <div className="flex flex-col gap-4">
        {!isLoading && !isError && reviews && reviews.length > 0 && (
          <div className="flex flex-col gap-3">
            <div className="flex min-h-9 flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-medium text-foreground tabular-nums">
                  {formatCountLabel(filteredReviews.length, "review")}
                </span>
                {activeTierConfig && (
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => void setReviewQuery({ tier: null })}
                    className="h-7 gap-1.5 rounded-full px-2.5 text-xs"
                  >
                    <span
                      aria-hidden="true"
                      className="size-2 rounded-full"
                      style={{ backgroundColor: activeTierConfig.color }}
                    />
                    <span>{activeTierConfig.label}</span>
                    <X className="size-3" aria-hidden="true" />
                  </Button>
                )}
              </div>

              <fieldset
                aria-label="Sort reviews"
                className="m-0 inline-flex items-center gap-1 rounded-full border border-border/80 bg-muted/40 p-1"
              >
                {SORT_LABELS.map((option) => {
                  const isSelected = sort === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => void setReviewQuery({ sort: option.id })}
                      className={cn(
                        "cursor-pointer rounded-full px-3 py-1 text-xs font-medium whitespace-nowrap transition-[color,background-color,box-shadow,transform] duration-150 ease-out outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97]",
                        isSelected
                          ? "bg-background text-foreground shadow-xs"
                          : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </fieldset>
            </div>

            <TopicChipSelector
              showAllOption
              label="Filter reviews by topic"
              selectedTopic={activeTopic}
              onSelectTopic={(topic) => void setReviewQuery({ topic })}
            />
          </div>
        )}

        {actionError && (
          <Alert variant="destructive" aria-live="polite">
            <AlertCircle aria-hidden="true" />
            <AlertTitle>Action failed</AlertTitle>
            <AlertDescription>{actionError}</AlertDescription>
          </Alert>
        )}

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
          reviews &&
          reviews.length > 0 &&
          filteredReviews.length === 0 &&
          (activeTierConfig || activeTopicConfig) && (
            <Empty className="bg-card/50">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Star aria-hidden="true" />
                </EmptyMedia>
                <EmptyTitle>
                  No {activeTierConfig ? `${activeTierConfig.label} ` : ""}
                  {activeTopicConfig ? `${activeTopicConfig.label} ` : ""}
                  reviews yet
                </EmptyTitle>
                <EmptyDescription>
                  No reviews match your current verdict and topic filters.
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    void setReviewQuery({ tier: null, topic: null })
                  }
                >
                  Show all reviews
                </Button>
              </EmptyContent>
            </Empty>
          )}

        {!isLoading &&
          !isError &&
          filteredReviews.map((review) => {
            const authorHandle =
              review.users.email?.split("@")[0]?.trim() || "student";
            const tier = SENTIMENT_TIER_MAP[getReviewTierId(review.rating)];
            const topicConfig = review.topic
              ? CAMPUS_TOPIC_MAP[review.topic]
              : null;

            return (
              <Card
                key={review.id}
                className="transition-[border-color,box-shadow] duration-150 ease-out hover:border-primary/35 hover:shadow-sm"
              >
                <CardHeader>
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex min-w-0 items-center gap-3">
                      <Avatar className="shrink-0">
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
                            @{authorHandle}
                          </span>
                          {review.isVerifiedStudent && (
                            <Badge
                              variant="secondary"
                              className="gap-1 px-1.5 py-0 text-[11px] font-medium"
                            >
                              <CheckCircle2
                                className="size-3 text-success"
                                aria-hidden="true"
                              />
                              Verified Campus
                            </Badge>
                          )}
                        </div>
                        <span className="mt-1 block text-xs text-muted-foreground">
                          {formatSafeDate(review.created_at)}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {topicConfig && (
                        <button
                          type="button"
                          onClick={() =>
                            void setReviewQuery({
                              topic:
                                activeTopic === topicConfig.id
                                  ? null
                                  : topicConfig.id,
                            })
                          }
                          className="cursor-pointer rounded-full border border-border/80 bg-secondary/70 px-2.5 py-0.5 text-[11px] font-medium text-secondary-foreground transition-colors hover:bg-secondary"
                        >
                          {topicConfig.label}
                        </button>
                      )}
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
                <CardFooter className="flex items-center justify-between gap-3 border-t pt-3">
                  <Button
                    type="button"
                    variant={review.hasVoted ? "secondary" : "ghost"}
                    size="sm"
                    disabled={
                      votingId === review.id || deletingId === review.id
                    }
                    aria-pressed={review.hasVoted}
                    onClick={() => void handleToggleHelpful(review.id)}
                    className={cn(
                      "h-8 rounded-full px-3 text-xs tabular-nums",
                      review.hasVoted
                        ? "text-primary"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <ThumbsUp
                      className={cn(
                        "size-3.5",
                        review.hasVoted && "fill-current",
                      )}
                      aria-hidden="true"
                    />
                    <span>Helpful</span>
                    <span className="text-muted-foreground">
                      · {review.votes}
                    </span>
                  </Button>

                  {review.isOwner && (
                    <ConfirmDeleteButton
                      label="Delete review"
                      onConfirm={() => handleDeleteReview(review.id)}
                      disabled={deletingId === review.id}
                    />
                  )}
                </CardFooter>
              </Card>
            );
          })}
      </div>
    </div>
  );
}
