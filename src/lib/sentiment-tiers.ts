export type SentimentTierId = "skip" | "mixed" | "go-for-it" | "top-pick";

export interface SentimentTierConfig {
  id: SentimentTierId;
  label: string;
  ratingValue: number;
  color: string;
  dotClass: string;
  textClass: string;
  pillActiveClass: string;
}

export const SENTIMENT_TIERS: ReadonlyArray<SentimentTierConfig> = [
  {
    id: "skip",
    label: "Skip",
    ratingValue: 1,
    color: "var(--destructive)",
    dotClass: "bg-destructive",
    textClass: "text-destructive",
    pillActiveClass: "bg-destructive text-destructive-foreground shadow-xs",
  },
  {
    id: "mixed",
    label: "Mixed",
    ratingValue: 3,
    color: "var(--warning)",
    dotClass: "bg-warning",
    textClass: "text-warning-foreground dark:text-warning",
    pillActiveClass: "bg-warning text-warning-foreground shadow-xs",
  },
  {
    id: "go-for-it",
    label: "Go for it",
    ratingValue: 4,
    color: "var(--success)",
    dotClass: "bg-success",
    textClass: "text-success",
    pillActiveClass: "bg-success text-success-foreground shadow-xs",
  },
  {
    id: "top-pick",
    label: "Top Pick",
    ratingValue: 5,
    color: "var(--chart-4)",
    dotClass: "bg-chart-4",
    textClass: "text-chart-4",
    pillActiveClass: "bg-chart-4 text-primary-foreground shadow-xs",
  },
] as const;

export const SENTIMENT_TIER_MAP: Record<SentimentTierId, SentimentTierConfig> =
  {
    skip: SENTIMENT_TIERS[0],
    mixed: SENTIMENT_TIERS[1],
    "go-for-it": SENTIMENT_TIERS[2],
    "top-pick": SENTIMENT_TIERS[3],
  };

export function getReviewTierId(rating: number): SentimentTierId {
  if (rating >= 5) return "top-pick";
  if (rating >= 4) return "go-for-it";
  if (rating >= 3) return "mixed";
  return "skip";
}

export function getCampusTierId(averageRating: number): SentimentTierId {
  if (averageRating >= 4.8) return "top-pick";
  if (averageRating >= 4.6) return "go-for-it";
  if (averageRating >= 4.0) return "mixed";
  return "skip";
}
