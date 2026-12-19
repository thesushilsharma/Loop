"use client";

import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { TUITION_TIER_MAP, type TuitionTierId } from "@/lib/tuition-tiers";
import { cn } from "@/lib/utils";

/**
 * Displays a compact tuition tier badge (`$`–`$$$$`) with a hover/focus tooltip
 * explaining annual tuition context, or optional inline tuition range text for
 * detail and comparison views.
 */
export function TuitionBadge({
  tier,
  range,
  showRangeInline = false,
  className,
}: {
  tier?: TuitionTierId | null;
  range?: string | null;
  showRangeInline?: boolean;
  className?: string;
}) {
  if (!tier) return null;

  const config = TUITION_TIER_MAP[tier];
  const tooltipText = range
    ? `${config.label} tuition · ${range}`
    : `${config.label} tuition · ${config.description}`;

  const pill = (
    <Badge
      variant="outline"
      className={cn(
        "shrink-0 cursor-default gap-1 font-medium tabular-nums",
        config.badgeClass,
        className,
      )}
      aria-label={tooltipText}
    >
      <span>{config.id}</span>
    </Badge>
  );

  if (showRangeInline) {
    return (
      <div className="inline-flex flex-wrap items-center gap-2">
        <Tooltip>
          <TooltipTrigger render={pill} />
          <TooltipContent side="top">{config.description}</TooltipContent>
        </Tooltip>
        {range && (
          <span className="text-xs font-medium text-muted-foreground tabular-nums">
            {range}
          </span>
        )}
      </div>
    );
  }

  return (
    <Tooltip>
      <TooltipTrigger render={pill} />
      <TooltipContent side="top">{tooltipText}</TooltipContent>
    </Tooltip>
  );
}
