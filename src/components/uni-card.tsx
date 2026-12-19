"use client";

import { ArrowUpRight, MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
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
import { StarRating } from "@/components/ui/star-rating";
import { useReviews } from "@/hooks/useReviews";
import type { University } from "@/lib/types";
import { formatCountLabel, formatRating } from "@/lib/utils";

export function UniCard({ uni }: { uni: University }) {
  const [erroredUrl, setErroredUrl] = useState<string | null>(null);
  const showImage = Boolean(uni.imageUrl && erroredUrl !== uni.imageUrl);

  const {
    data: reviews,
    isLoading,
    error,
  } = useReviews(uni.universityId.toString());

  const aggregateRating =
    reviews && reviews.length > 0
      ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
      : null;

  const reviewCount = reviews?.length || 0;
  const trimmedAddress = uni.address?.trim();
  const trimmedDescription = uni.description?.trim();

  return (
    <Card className="flex flex-col justify-between transition-[border-color,box-shadow] duration-150 [content-visibility:auto] [contain-intrinsic-size:auto_360px] hover:border-primary/40 hover:shadow-md">
      <div className="flex min-w-0 flex-col gap-4">
        <CardHeader>
          {showImage && uni.imageUrl ? (
            <div className="relative h-44 w-full overflow-hidden rounded-lg bg-muted">
              <Image
                src={uni.imageUrl}
                alt={uni.title}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover"
                onError={() => setErroredUrl(uni.imageUrl)}
              />
            </div>
          ) : (
            <div className="flex h-44 w-full items-center justify-center rounded-lg bg-muted">
              <span className="text-sm text-muted-foreground">No image</span>
            </div>
          )}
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
            {isLoading ? (
              <Skeleton className="h-5 w-28" />
            ) : error ? (
              <span className="text-xs text-muted-foreground">
                Rating unavailable
              </span>
            ) : aggregateRating !== null ? (
              <div className="flex flex-wrap items-center gap-2">
                <StarRating rating={aggregateRating} />
                <span className="text-sm font-medium tabular-nums">
                  {formatRating(aggregateRating)}
                </span>
                <Badge variant="secondary" className="tabular-nums">
                  {formatCountLabel(reviewCount, "review", "reviews", true)}
                </Badge>
              </div>
            ) : (
              <Badge variant="outline">No reviews yet</Badge>
            )}
          </div>
        </CardContent>
      </div>

      <CardFooter>
        <Button
          render={<Link href={`/account/uni/${uni.universityId}`} />}
          nativeButton={false}
          className="w-full"
        >
          View Details
          <ArrowUpRight data-icon="inline-end" aria-hidden="true" />
        </Button>
      </CardFooter>
    </Card>
  );
}
