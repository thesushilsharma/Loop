"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface RatingGaugeProps {
  value: number;
  min?: number;
  max?: number;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
  showEmoji?: boolean;
  className?: string;
}

const ZONES = [
  { range: [0, 1], color: "var(--destructive)", label: "Poor" },
  { range: [1, 2], color: "oklch(0.65 0.16 42)", label: "Below Average" },
  { range: [2, 3], color: "var(--warning)", label: "Average" },
  { range: [3, 4], color: "oklch(0.62 0.14 142)", label: "Good" },
  { range: [4, 5], color: "var(--success)", label: "Excellent" },
] as const;

const EMOJIS = ["😞", "😕", "😐", "🙂", "😄"] as const;

const SIZE_CONFIG = {
  sm: {
    width: 100,
    height: 60,
    strokeWidth: 8,
    fontSize: 13,
    emojiSize: 18,
    needleWidth: 2,
  },
  md: {
    width: 160,
    height: 92,
    strokeWidth: 12,
    fontSize: 18,
    emojiSize: 26,
    needleWidth: 3,
  },
  lg: {
    width: 220,
    height: 124,
    strokeWidth: 15,
    fontSize: 24,
    emojiSize: 34,
    needleWidth: 4,
  },
} as const;

function describeArc(
  cx: number,
  cy: number,
  radius: number,
  startAngle: number,
  endAngle: number,
): string {
  const startRad = (startAngle * Math.PI) / 180;
  const endRad = (endAngle * Math.PI) / 180;

  const x1 = cx + radius * Math.cos(startRad);
  const y1 = cy + radius * Math.sin(startRad);
  const x2 = cx + radius * Math.cos(endRad);
  const y2 = cy + radius * Math.sin(endRad);
  const largeArcFlag = endAngle - startAngle <= 180 ? 0 : 1;

  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
}

export function RatingGauge({
  value,
  min = 0,
  max = 5,
  size = "md",
  showLabel = true,
  showEmoji = true,
  className,
}: RatingGaugeProps) {
  const gaugeId = React.useId();
  const config = SIZE_CONFIG[size];
  const { width, height, strokeWidth, fontSize, emojiSize, needleWidth } =
    config;

  const clampedValue = Math.max(min, Math.min(max, value));
  const span = max - min || 1;
  const percentage = (clampedValue - min) / span;
  const normalizedFive = percentage * 5;
  const needleRotation = -90 + percentage * 180;

  const centerX = width / 2;
  const centerY = height - strokeWidth / 2;
  const radius = (width - strokeWidth * 2) / 2;

  const currentZoneIndex = Math.min(
    Math.floor(normalizedFive),
    ZONES.length - 1,
  );
  const currentZone = ZONES[Math.max(0, currentZoneIndex)];
  const emoji = EMOJIS[Math.max(0, currentZoneIndex)];
  const needleLength = radius - strokeWidth / 2;

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-1",
        className,
      )}
    >
      <meter
        min={min}
        max={max}
        value={Number(clampedValue.toFixed(1))}
        aria-label={`Rating ${clampedValue.toFixed(1)} out of ${max} — ${currentZone.label}`}
        className="sr-only"
      >
        {clampedValue.toFixed(1)} out of {max} — {currentZone.label}
      </meter>
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        className="overflow-visible"
        aria-hidden="true"
      >
        {ZONES.map((zone) => {
          const startPercent = zone.range[0] / 5;
          const endPercent = zone.range[1] / 5;
          const startAngle = -180 + startPercent * 180;
          const endAngle = -180 + endPercent * 180;

          return (
            <path
              key={`${gaugeId}-${zone.label}`}
              d={describeArc(centerX, centerY, radius, startAngle, endAngle)}
              fill="none"
              stroke={zone.color}
              strokeOpacity={0.26}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
            />
          );
        })}

        {percentage > 0 && (
          <path
            d={describeArc(
              centerX,
              centerY,
              radius,
              -180,
              -180 + percentage * 180,
            )}
            fill="none"
            stroke={currentZone.color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
        )}

        <g
          style={{
            transform: `rotate(${needleRotation}deg)`,
            transformOrigin: `${centerX}px ${centerY}px`,
            transition: "transform 450ms var(--ease-out)",
          }}
        >
          <line
            x1={centerX}
            y1={centerY}
            x2={centerX}
            y2={centerY - needleLength}
            stroke="var(--foreground)"
            strokeWidth={needleWidth}
            strokeLinecap="round"
          />
        </g>

        <circle
          cx={centerX}
          cy={centerY}
          r={size === "sm" ? 3.5 : size === "md" ? 5 : 6.5}
          fill="var(--foreground)"
        />

        <text
          x={centerX}
          y={centerY - fontSize * 1.1}
          textAnchor="middle"
          fontSize={fontSize}
          fontWeight={700}
          fill="var(--foreground)"
          className="tabular-nums"
        >
          {clampedValue.toFixed(1)}
        </text>
      </svg>

      {(showEmoji || showLabel) && (
        <div className="flex items-center gap-1.5">
          {showEmoji && (
            <span
              aria-hidden="true"
              style={{ fontSize: emojiSize, lineHeight: 1 }}
            >
              {emoji}
            </span>
          )}
          {showLabel && (
            <span
              className="text-xs font-semibold sm:text-sm"
              style={{ color: currentZone.color }}
            >
              {currentZone.label}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
