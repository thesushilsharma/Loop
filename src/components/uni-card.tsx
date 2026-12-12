import { ArrowUpRight, MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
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

export function UniCard({ uni }: { uni: University }) {
  const {
    data: reviews,
    isLoading,
    error,
  } = useReviews(uni.universityId.toString());

  const aggregateRating =
    reviews && reviews.length > 0
      ? Number(
          (
            reviews.reduce((sum, review) => sum + review.rating, 0) /
            reviews.length
          ).toFixed(1),
        )
      : null;

  const reviewCount = reviews?.length || 0;

  return (
    <Card className="flex flex-col justify-between transition-all duration-200 hover:border-primary/40 hover:shadow-md">
      <div className="flex flex-col gap-4">
        <CardHeader>
          {uni.imageUrl ? (
            <div className="relative h-44 w-full overflow-hidden rounded-lg bg-muted">
              <Image
                src={uni.imageUrl}
                alt={uni.title}
                fill
                className="object-contain p-3"
              />
            </div>
          ) : (
            <div className="flex h-44 w-full items-center justify-center rounded-lg bg-muted">
              <span className="text-sm text-muted-foreground">No image</span>
            </div>
          )}
          <CardTitle className="mt-2 line-clamp-1 text-lg">
            {uni.title}
          </CardTitle>
          {uni.address && (
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <MapPin className="size-3.5 shrink-0" />
              <span className="truncate">{uni.address}</span>
            </div>
          )}
        </CardHeader>

        <CardContent className="flex flex-col gap-3">
          <CardDescription className="line-clamp-3">
            {uni.description}
          </CardDescription>

          <div className="flex items-center justify-between gap-2 pt-1">
            {isLoading ? (
              <Skeleton className="h-5 w-28" />
            ) : error ? (
              <span className="text-xs text-muted-foreground">
                Rating unavailable
              </span>
            ) : aggregateRating !== null ? (
              <div className="flex items-center gap-2">
                <StarRating rating={aggregateRating} />
                <span className="text-sm font-medium">{aggregateRating}</span>
                <Badge variant="secondary">
                  {reviewCount} review{reviewCount !== 1 ? "s" : ""}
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
          <ArrowUpRight data-icon="inline-end" />
        </Button>
      </CardFooter>
    </Card>
  );
}
