"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface MeterProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number;
  max?: number;
  size?: "sm" | "md" | "lg";
  showEmoji?: boolean;
  className?: string;
  indicatorClassName?: string;
  labelClassName?: string;
}

const Meter = React.forwardRef<HTMLDivElement, MeterProps>(
  (
    {
      value,
      max = 100,
      size = "md",
      showEmoji = true,
      className,
      indicatorClassName,
      labelClassName,
      ...props
    },
    ref,
  ) => {
    // Normalize value between 0 and 1
    const normalizedValue = Math.min(Math.max(value, 0), max) / max;

    // Calculate rotation angle (from -90 to 90 degrees)
    const rotationAngle = -90 + normalizedValue * 180;

    // Determine emoji based on value
    const getEmoji = () => {
      if (normalizedValue < 0.3) return "💀";
      if (normalizedValue >= 0.8) return "🔥";
      return "";
    };

    // Size classes
    const sizeClasses = {
      sm: {
        container: "h-24 w-48",
        gauge: "h-16 w-32",
        indicator: "h-16 w-1",
        emoji: "text-xl",
      },
      md: {
        container: "h-32 w-64",
        gauge: "h-24 w-48",
        indicator: "h-24 w-1.5",
        emoji: "text-2xl",
      },
      lg: {
        container: "h-40 w-80",
        gauge: "h-32 w-64",
        indicator: "h-32 w-2",
        emoji: "text-3xl",
      },
    };

    return (
      <div
        ref={ref}
        className={cn(
          "relative flex flex-col items-center",
          sizeClasses[size].container,
          className,
        )}
        {...props}
      >
        {/* Gauge Background */}
        <div
          className={cn(
            "relative overflow-hidden rounded-t-full bg-muted",
            sizeClasses[size].gauge,
          )}
        >
          {/* Negative Zone */}
          <div className="absolute bottom-0 left-0 h-full w-[25%] rounded-tl-full bg-destructive" />
          {/* Cautious Zone */}
          <div className="absolute bottom-0 left-[25%] h-full w-[25%] bg-warning" />
          {/* Positive Zone */}
          <div className="absolute bottom-0 left-[50%] h-full w-[30%] bg-success" />
          {/* Strong Positive Zone */}
          <div className="absolute bottom-0 left-[80%] h-full w-[20%] rounded-tr-full bg-primary" />

          {/* Indicator */}
          <div
            className={cn(
              "absolute bottom-0 left-1/2 origin-bottom -translate-x-1/2 rounded-full bg-card shadow-xs transition-transform duration-300 ease-out",
              sizeClasses[size].indicator,
              indicatorClassName,
            )}
            style={{
              transform: `translateX(-50%) rotate(${rotationAngle}deg)`,
            }}
          />

          {/* Indicator Pivot */}
          <div className="absolute bottom-0 left-1/2 size-3 -translate-x-1/2 translate-y-1/2 rounded-full bg-foreground" />
        </div>

        {/* Labels */}
        <div
          className={cn(
            "mt-2 flex w-full justify-between text-sm",
            labelClassName,
          )}
        >
          <span className="font-medium text-destructive">Low</span>
          <span className="font-medium text-success">High</span>
        </div>

        {/* Emoji Display */}
        {showEmoji && getEmoji() && (
          <div
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2",
              sizeClasses[size].emoji,
            )}
          >
            {getEmoji()}
          </div>
        )}
      </div>
    );
  },
);

Meter.displayName = "Meter";

export { Meter };
