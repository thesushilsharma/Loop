export type TuitionTierId = "$" | "$$" | "$$$" | "$$$$";

export interface TuitionTierConfig {
  id: TuitionTierId;
  label: string;
  description: string;
  badgeClass: string;
}

export const TUITION_TIERS: ReadonlyArray<TuitionTierConfig> = [
  {
    id: "$",
    label: "Very Affordable",
    description: "Heavily subsidized or low public annual tuition",
    badgeClass: "border-success/35 bg-success/10 text-success",
  },
  {
    id: "$$",
    label: "Moderate",
    description: "Mid-range public or regional private tuition",
    badgeClass: "border-primary/35 bg-primary/10 text-primary",
  },
  {
    id: "$$$",
    label: "High",
    description: "International branch campus or major global public tuition",
    badgeClass:
      "border-warning/45 bg-warning/12 text-warning-foreground dark:text-warning",
  },
  {
    id: "$$$$",
    label: "Premium",
    description: "Premium private or flagship international tuition",
    badgeClass: "border-chart-4/40 bg-chart-4/10 text-chart-4",
  },
] as const;

export const TUITION_TIER_MAP: Record<TuitionTierId, TuitionTierConfig> = {
  $: TUITION_TIERS[0],
  $$: TUITION_TIERS[1],
  $$$: TUITION_TIERS[2],
  $$$$: TUITION_TIERS[3],
};

export function parseTuitionTier(
  raw: string | null | undefined,
): TuitionTierId | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (
    trimmed === "$" ||
    trimmed === "$$" ||
    trimmed === "$$$" ||
    trimmed === "$$$$"
  ) {
    return trimmed;
  }
  return null;
}
