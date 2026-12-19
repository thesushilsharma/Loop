"use client";

import type * as React from "react";
import { RatingGauge } from "@/components/ui/rating-gauge";
import { cn } from "@/lib/utils";

export interface MeterProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number;
  max?: number;
  size?: "sm" | "md" | "lg";
  showEmoji?: boolean;
  className?: string;
}

export function Meter({
  value,
  max = 100,
  size = "md",
  showEmoji = true,
  className,
  ...props
}: MeterProps) {
  const safeMax = max > 0 ? max : 100;
  const clamped = Math.max(0, Math.min(safeMax, value));
  const fiveScaleValue = (clamped / safeMax) * 5;

  return (
    <div
      className={cn("inline-flex flex-col items-center", className)}
      {...props}
    >
      <RatingGauge
        value={fiveScaleValue}
        min={0}
        max={5}
        size={size}
        showEmoji={showEmoji}
        showLabel={size !== "sm"}
      />
    </div>
  );
}
