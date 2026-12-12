import { Star, StarHalf } from "lucide-react";

import { cn } from "@/lib/utils";

interface StarRatingProps {
  rating: number;
  className?: string;
}

const STAR_KEYS = ["one", "two", "three", "four", "five"] as const;

export function StarRating({ rating, className }: StarRatingProps) {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;
  const statuses = STAR_KEYS.map((_, idx) => {
    if (idx < fullStars) return "full" as const;
    if (idx === fullStars && hasHalfStar) return "half" as const;
    return "empty" as const;
  });

  return (
    <div
      role="img"
      className={cn("flex items-center gap-0.5", className)}
      aria-label={`Rated ${rating} out of 5 stars`}
    >
      {statuses.map((status, idx) => {
        const key = STAR_KEYS[idx];
        if (status === "full") {
          return (
            <Star
              key={`full-${key}`}
              aria-hidden="true"
              className="size-4 fill-warning text-warning"
            />
          );
        }
        if (status === "half") {
          return (
            <StarHalf
              key={`half-${key}`}
              aria-hidden="true"
              className="size-4 fill-warning text-warning"
            />
          );
        }
        return (
          <Star
            key={`empty-${key}`}
            aria-hidden="true"
            className="size-4 text-muted-foreground/30"
          />
        );
      })}
    </div>
  );
}
