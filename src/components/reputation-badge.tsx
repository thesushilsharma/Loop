import { cn } from "@/lib/utils";

export type ReputationLevel =
  | "newcomer"
  | "contributor"
  | "trusted"
  | "expert"
  | "legend";

export function getReputationLevel(points: number): ReputationLevel {
  if (points >= 500) return "legend";
  if (points >= 250) return "expert";
  if (points >= 100) return "trusted";
  if (points >= 30) return "contributor";
  return "newcomer";
}

const LEVEL_CONFIG: Record<
  ReputationLevel,
  { label: string; icon: string; badgeClass: string }
> = {
  newcomer: {
    label: "Newcomer",
    icon: "🌱",
    badgeClass: "bg-success/10 text-success border-success/20",
  },
  contributor: {
    label: "Contributor",
    icon: "⭐",
    badgeClass: "bg-primary/10 text-primary border-primary/20",
  },
  trusted: {
    label: "Trusted",
    icon: "🛡️",
    badgeClass: "bg-chart-4/10 text-chart-4 border-chart-4/20",
  },
  expert: {
    label: "Expert",
    icon: "🎓",
    badgeClass:
      "bg-warning/15 text-warning-foreground border-warning/30 dark:text-warning",
  },
  legend: {
    label: "Legend",
    icon: "👑",
    badgeClass: "bg-destructive/10 text-destructive border-destructive/20",
  },
};

const SIZE_CLASSES = {
  sm: "px-2 py-0.5 text-xs",
  md: "px-2.5 py-1 text-xs",
  lg: "px-3 py-1.5 text-sm",
} as const;

export function ReputationBadge({
  level,
  points,
  showPoints = true,
  size = "md",
  className,
}: {
  level: ReputationLevel;
  points: number;
  showPoints?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const config = LEVEL_CONFIG[level];

  return (
    <span
      title={`${config.label} · ${points} reputation points`}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border font-medium transition-transform duration-150 ease-out hover:scale-[1.03]",
        config.badgeClass,
        SIZE_CLASSES[size],
        className,
      )}
    >
      <span aria-hidden="true">{config.icon}</span>
      <span>{config.label}</span>
      {showPoints && (
        <span className="opacity-75 tabular-nums">({points})</span>
      )}
    </span>
  );
}
