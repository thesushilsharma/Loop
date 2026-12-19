"use client";

import { ArrowUpRight, Check, MapPin, Scale } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { BookmarkButton } from "@/components/bookmark-button";
import { CampusVerdictBadge } from "@/components/campus-verdict-badge";
import { TuitionBadge } from "@/components/tuition-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useReviews } from "@/hooks/useReviews";
import {
  getAggregateVerdict,
  type SentimentTierId,
} from "@/lib/sentiment-tiers";
import type { University } from "@/lib/types";
import { cn, formatCountLabel } from "@/lib/utils";

export type UniversityDirectoryItem = University & {
  verdict?: SentimentTierId | null;
  reviewCount?: number;
  isBookmarked?: boolean;
};

export function UniCard({
  uni,
  isCompared = false,
  compareDisabled = false,
  onToggleCompare,
  onBookmarkedChange,
}: {
  uni: UniversityDirectoryItem;
  isCompared?: boolean;
  compareDisabled?: boolean;
  onToggleCompare?: (universityId: number) => void;
  onBookmarkedChange?: (universityId: number, bookmarked: boolean) => void;
}) {
  const [erroredUrl, setErroredUrl] = useState<string | null>(null);
  const showImage = Boolean(uni.imageUrl && erroredUrl !== uni.imageUrl);

  const hasPreloadedStats =
    uni.reviewCount !== undefined && uni.verdict !== undefined;

  const {
    data: reviews,
    isLoading,
    error,
  } = useReviews(uni.universityId.toString(), { enabled: !hasPreloadedStats });

  const resolvedVerdict: SentimentTierId | null = hasPreloadedStats
    ? (uni.verdict ?? null)
    : reviews && reviews.length > 0
      ? getAggregateVerdict(reviews.map((review) => review.verdict))
      : null;

  const reviewCount = hasPreloadedStats
    ? Number(uni.reviewCount ?? 0)
    : reviews?.length || 0;

  const trimmedAddress = uni.address?.trim();
  const trimmedDescription = uni.description?.trim();

  return (
    <Card className="flex flex-col justify-between transition-[border-color,box-shadow] duration-150 hover:border-primary/40 hover:shadow-md">
      <div className="flex min-w-0 flex-col gap-4">
        <CardHeader>
          <div className="relative h-44 w-full overflow-hidden rounded-lg bg-muted">
            {showImage && uni.imageUrl ? (
              <Image
                src={uni.imageUrl}
                alt={uni.title}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover"
                onError={() => setErroredUrl(uni.imageUrl)}
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <span className="text-sm text-muted-foreground">No image</span>
              </div>
            )}
            <BookmarkButton
              variant="icon"
              universityId={uni.universityId}
              initialBookmarked={Boolean(uni.isBookmarked)}
              onBookmarkedChange={onBookmarkedChange}
              className="absolute top-2.5 right-2.5"
            />
          </div>
          <CardTitle
            dir="auto"
            title={uni.title}
            className="mt-2 line-clamp-2 text-lg leading-snug wrap-anywhere"
          >
            {uni.title}
          </CardTitle>
          {trimmedAddress && (
            <div className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
              <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
              <span
                dir="auto"
                title={trimmedAddress}
                className="min-w-0 truncate"
              >
                {trimmedAddress}
              </span>
            </div>
          )}
        </CardHeader>

        <CardContent className="flex min-w-0 flex-col gap-3">
          {trimmedDescription && (
            <CardDescription dir="auto" className="line-clamp-3 wrap-anywhere">
              {trimmedDescription}
            </CardDescription>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            {!hasPreloadedStats && isLoading ? (
              <Skeleton className="h-6 w-36" />
            ) : !hasPreloadedStats && error ? (
              <span className="text-xs text-muted-foreground">
                Rating unavailable
              </span>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <CampusVerdictBadge verdict={resolvedVerdict} />
                {reviewCount > 0 && (
                  <Badge variant="secondary" className="tabular-nums">
                    {formatCountLabel(reviewCount, "review", "reviews", true)}
                  </Badge>
                )}
                <TuitionBadge tier={uni.tuitionTier} range={uni.tuitionRange} />
              </div>
            )}
          </div>
        </CardContent>
      </div>

      <CardFooter className={cn("gap-2", onToggleCompare && "flex-wrap")}>
        <Button
          render={<Link href={`/account/uni/${uni.universityId}`} />}
          nativeButton={false}
          className={onToggleCompare ? "min-w-0 flex-1" : "w-full"}
        >
          View Details
          <ArrowUpRight data-icon="inline-end" aria-hidden="true" />
        </Button>

        {onToggleCompare && (
          <Button
            type="button"
            variant={isCompared ? "secondary" : "outline"}
            aria-pressed={isCompared}
            disabled={compareDisabled && !isCompared}
            onClick={() => onToggleCompare(uni.universityId)}
            className="shrink-0 gap-1.5 tabular-nums"
          >
            {isCompared ? (
              <Check className="size-3.5 text-primary" aria-hidden="true" />
            ) : (
              <Scale className="size-3.5" aria-hidden="true" />
            )}
            <span>{isCompared ? "Selected" : "Compare"}</span>
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
