export const SENTIMENT_TIER_IDS = [
  "skip",
  "mixed",
  "go-for-it",
  "top-pick",
] as const;

export type SentimentTierId = (typeof SENTIMENT_TIER_IDS)[number];

export interface SentimentTierConfig {
  id: SentimentTierId;
  label: string;
  color: string;
  dotClass: string;
  textClass: string;
  pillActiveClass: string;
}

export const SENTIMENT_TIERS: ReadonlyArray<SentimentTierConfig> = [
  {
    id: "skip",
    label: "Skip",
    color: "var(--destructive)",
    dotClass: "bg-destructive",
    textClass: "text-destructive",
    pillActiveClass: "bg-destructive text-destructive-foreground shadow-xs",
  },
  {
    id: "mixed",
    label: "Mixed",
    color: "var(--warning)",
    dotClass: "bg-warning",
    textClass: "text-warning-foreground dark:text-warning",
    pillActiveClass: "bg-warning text-warning-foreground shadow-xs",
  },
  {
    id: "go-for-it",
    label: "Go for it",
    color: "var(--success)",
    dotClass: "bg-success",
    textClass: "text-success",
    pillActiveClass: "bg-success text-success-foreground shadow-xs",
  },
  {
    id: "top-pick",
    label: "Top Pick",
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

const SENTIMENT_TIER_SCORE: Record<SentimentTierId, number> = {
  skip: 1,
  mixed: 2,
  "go-for-it": 3,
  "top-pick": 4,
};

export function parseSentimentTierId(
  raw: string | null | undefined,
): SentimentTierId | null {
  if (!raw) return null;
  const normalized = raw.trim().toLowerCase();
  return (SENTIMENT_TIER_IDS as readonly string[]).includes(normalized)
    ? (normalized as SentimentTierId)
    : null;
}

export function getVerdictScore(
  verdict: SentimentTierId | null | undefined,
): number {
  if (!verdict) return 0;
  return SENTIMENT_TIER_SCORE[verdict] ?? 0;
}

export function verdictFromAverageScore(
  avgScore: number | null | undefined,
): SentimentTierId | null {
  if (!avgScore || avgScore <= 0) return null;
  if (avgScore >= 3.5) return "top-pick";
  if (avgScore >= 2.5) return "go-for-it";
  if (avgScore >= 1.5) return "mixed";
  return "skip";
}

export function getAggregateVerdict(
  verdicts: ReadonlyArray<SentimentTierId | string | null | undefined>,
): SentimentTierId | null {
  let sum = 0;
  let count = 0;
  for (const raw of verdicts) {
    const parsed = parseSentimentTierId(raw);
    if (parsed) {
      sum += getVerdictScore(parsed);
      count += 1;
    }
  }
  return count > 0 ? verdictFromAverageScore(sum / count) : null;
}

export function resolveCampusVerdict({
  liveReviewCount,
  liveVerdictAvg,
}: {
  liveReviewCount: number;
  liveVerdictAvg: number | null | undefined;
}): SentimentTierId | null {
  if (liveReviewCount <= 0) return null;
  return verdictFromAverageScore(liveVerdictAvg);
}
