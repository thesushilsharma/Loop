"use client";

import { useState } from "react";
import { cn, formatCount } from "@/lib/utils";

export interface SentimentSegment {
  id: string;
  label: string;
  count: number;
  color: string;
  textClass: string;
}

const CX = 130;
const CY = 128;
const RADIUS = 96;
const STROKE_WIDTH = 22;

function polarToCartesian(
  cx: number,
  cy: number,
  radius: number,
  angleDeg: number,
) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(rad),
    y: cy + radius * Math.sin(rad),
  };
}

function describeArc(
  cx: number,
  cy: number,
  radius: number,
  startAngle: number,
  endAngle: number,
): string {
  const start = polarToCartesian(cx, cy, radius, startAngle);
  const end = polarToCartesian(cx, cy, radius, endAngle);
  const largeArc = endAngle - startAngle > 180 ? "1" : "0";
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${radius} ${radius} 0 ${largeArc} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}

function formatPercentLabel(count: number, total: number): string {
  if (total <= 0 || count <= 0) return "0%";
  const pct = (count / total) * 100;
  if (pct < 1) return "<1%";
  return `${Math.round(pct)}%`;
}

export function SentimentMeter({
  segments,
  unitLabel = "Reviews",
  selectedId: controlledSelectedId,
  onSelectSegment,
  className,
}: {
  segments: SentimentSegment[];
  unitLabel?: string;
  selectedId?: string | null;
  onSelectSegment?: (id: string | null) => void;
  className?: string;
}) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [uncontrolledSelectedId, setUncontrolledSelectedId] = useState<
    string | null
  >(null);

  const isControlled = controlledSelectedId !== undefined;
  const selectedId = isControlled
    ? controlledSelectedId
    : uncontrolledSelectedId;

  const handleToggleSegment = (id: string) => {
    const next = selectedId === id ? null : id;
    if (!isControlled) {
      setUncontrolledSelectedId(next);
    }
    onSelectSegment?.(next);
  };

  const total = segments.reduce((sum, seg) => sum + Math.max(0, seg.count), 0);
  const nonZeroSegments = segments.filter((seg) => seg.count > 0);

  const dominantSegment =
    nonZeroSegments.reduce<SentimentSegment | null>(
      (best, seg) => (!best || seg.count > best.count ? seg : best),
      null,
    ) ?? segments[segments.length - 1];

  const activeId = hoveredId ?? selectedId;
  const displaySegment =
    segments.find((seg) => seg.id === activeId) ?? dominantSegment;

  // Allocate 180deg across active slices with clean rounded-cap spacing
  const totalSpan = 180;
  const gapDeg = nonZeroSegments.length > 1 ? 15 : 0;
  const usableSpan = Math.max(
    20,
    totalSpan - gapDeg * Math.max(0, nonZeroSegments.length - 1),
  );
  const minSliceDeg = 2;

  const rawAngles = nonZeroSegments.map((seg) =>
    Math.max(minSliceDeg, (seg.count / Math.max(1, total)) * usableSpan),
  );
  const rawAngleSum = rawAngles.reduce((sum, a) => sum + a, 0);
  const scaleFactor = rawAngleSum > 0 ? usableSpan / rawAngleSum : 1;

  let cursorAngle = -180;
  const arcSlices = nonZeroSegments.map((seg, idx) => {
    const span = rawAngles[idx] * scaleFactor;
    const startAngle = cursorAngle;
    const endAngle = cursorAngle + span;
    cursorAngle = endAngle + gapDeg;

    return {
      ...seg,
      startAngle,
      endAngle,
      d: describeArc(CX, CY, RADIUS, startAngle, endAngle),
    };
  });

  const displayPercent = displaySegment
    ? formatPercentLabel(displaySegment.count, total)
    : "0%";

  return (
    <div
      className={cn(
        "flex w-full flex-col items-center justify-between gap-4",
        className,
      )}
    >
      {/* Semicircular Multi-Segment Meter */}
      <div className="relative flex w-full max-w-[260px] flex-col items-center">
        <svg
          width={260}
          height={146}
          viewBox="0 0 260 146"
          className="h-auto w-full overflow-visible transition-[opacity,transform] duration-300 ease-out starting:scale-[0.97] starting:opacity-0"
          aria-hidden="true"
        >
          {/* Base background track when no data exists */}
          {arcSlices.length === 0 && (
            <path
              d={describeArc(CX, CY, RADIUS, -180, 0)}
              fill="none"
              stroke="var(--muted)"
              strokeWidth={STROKE_WIDTH}
              strokeLinecap="round"
            />
          )}

          {arcSlices.map((slice) => {
            const isDimmed = activeId !== null && activeId !== slice.id;
            const isHighlighted = activeId === slice.id;

            return (
              <path
                key={slice.id}
                d={slice.d}
                fill="none"
                stroke={slice.color}
                strokeWidth={isHighlighted ? STROKE_WIDTH + 3 : STROKE_WIDTH}
                strokeLinecap="round"
                strokeOpacity={isDimmed ? 0.32 : 1}
                onPointerEnter={() => setHoveredId(slice.id)}
                onPointerLeave={() => setHoveredId(null)}
                className="transition-[stroke-opacity,stroke-width] duration-150 ease-out"
              />
            );
          })}
        </svg>

        {/* Center Hero Value (fixed vertical metrics to prevent CLS on hover) */}
        <div
          aria-live="polite"
          className="pointer-events-none absolute inset-x-0 bottom-2 flex min-h-[3.5rem] flex-col items-center justify-end text-center"
        >
          <span
            className={cn(
              "text-3xl leading-none font-bold tracking-tight tabular-nums transition-colors duration-150 ease-out",
              displaySegment?.textClass ?? "text-foreground",
            )}
          >
            {displayPercent}
          </span>
          <span className="mt-1 text-xs font-medium text-muted-foreground tabular-nums">
            {formatCount(displaySegment?.count ?? 0)}/{formatCount(total)}{" "}
            {unitLabel}
          </span>
        </div>
      </div>

      {/* Interactive Breakdown Legend */}
      <div className="grid w-full grid-cols-2 gap-1.5 sm:grid-cols-2">
        {segments.map((seg) => {
          const isSelected = selectedId === seg.id;
          const isDimmed = activeId !== null && activeId !== seg.id;
          const pctLabel = formatPercentLabel(seg.count, total);

          return (
            <button
              key={seg.id}
              type="button"
              aria-pressed={isSelected}
              onMouseEnter={() => setHoveredId(seg.id)}
              onMouseLeave={() => setHoveredId(null)}
              onFocus={() => setHoveredId(seg.id)}
              onBlur={() => setHoveredId(null)}
              onClick={() => handleToggleSegment(seg.id)}
              className={cn(
                "flex items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-xs transition-[opacity,border-color,background-color,transform] duration-150 ease-out outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97]",
                isSelected
                  ? "border-primary/40 bg-accent/60"
                  : "border-border/60 bg-muted/20 hover:bg-muted/50",
                isDimmed ? "opacity-55" : "opacity-100",
              )}
            >
              <span className="flex min-w-0 items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="size-2 shrink-0 rounded-full"
                  style={{ backgroundColor: seg.color }}
                />
                <span className="truncate font-medium text-foreground">
                  {seg.label}
                </span>
              </span>
              <span className="shrink-0 font-semibold text-muted-foreground tabular-nums">
                {pctLabel}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
