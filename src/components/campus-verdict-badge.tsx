import { Badge } from "@/components/ui/badge";
import {
  SENTIMENT_TIER_MAP,
  type SentimentTierId,
} from "@/lib/sentiment-tiers";
import { cn } from "@/lib/utils";

/**
 * Displays the Campus Meter verdict tier pill (colored indicator dot + label)
 * without numeric out-of-5 scores or star icons.
 */
export function CampusVerdictBadge({
  verdict,
  className,
}: {
  verdict?: SentimentTierId | null;
  className?: string;
}) {
  if (!verdict) {
    return (
      <Badge
        variant="outline"
        className={cn("shrink-0 text-[11px]", className)}
      >
        No reviews yet
      </Badge>
    );
  }

  const tier = SENTIMENT_TIER_MAP[verdict];

  return (
    <Badge
      variant="outline"
      className={cn("shrink-0 gap-1.5 text-[11px]", className)}
    >
      <span
        aria-hidden="true"
        className="size-1.5 rounded-full"
        style={{ backgroundColor: tier.color }}
      />
      <span>{tier.label}</span>
    </Badge>
  );
}
