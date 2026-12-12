export { cn } from "cn";

const SUFFIX_TOKENS = new Set([
  "jr",
  "jr.",
  "sr",
  "sr.",
  "ii",
  "iii",
  "iv",
  "v",
]);
const LETTER_REGEX = /\p{L}/u;
const graphemeSegmenter =
  typeof Intl !== "undefined" && "Segmenter" in Intl
    ? new Intl.Segmenter(undefined, { granularity: "grapheme" })
    : null;

function toGraphemes(text: string): string[] {
  if (!graphemeSegmenter) return Array.from(text);
  return Array.from(graphemeSegmenter.segment(text), (s) => s.segment);
}

function firstLetterOrGrapheme(token: string): string {
  const graphemes = toGraphemes(token.trim());
  const letter = graphemes.find((g) => LETTER_REGEX.test(g));
  return letter ?? graphemes[0] ?? "";
}

/**
 * Extract safe, grapheme-aware initials from names/emails while skipping emojis and suffixes.
 */
export function getInitials(
  firstName?: string | null,
  lastName?: string | null,
  fallbackName?: string | null,
): string {
  const combined = [firstName?.trim(), lastName?.trim()]
    .filter(Boolean)
    .join(" ")
    .trim();
  const source = combined || fallbackName?.trim() || "";
  if (!source) return "U";

  const rawTokens = source.split(/\s+/).filter(Boolean);
  const withoutSuffixes = rawTokens.filter((token, idx) => {
    if (idx === 0 || rawTokens.length === 1) return true;
    return !SUFFIX_TOKENS.has(token.toLowerCase());
  });
  const letterTokens = withoutSuffixes.filter((token) =>
    LETTER_REGEX.test(token),
  );
  const tokens = letterTokens.length > 0 ? letterTokens : withoutSuffixes;

  if (tokens.length === 0) return "U";
  if (tokens.length === 1) {
    const first = firstLetterOrGrapheme(tokens[0]);
    return (first || "U").toLocaleUpperCase();
  }

  const first = firstLetterOrGrapheme(tokens[0]);
  const last = firstLetterOrGrapheme(tokens[tokens.length - 1]);
  const result = `${first}${last}`.trim();
  return (result || "U").toLocaleUpperCase();
}

/**
 * Format a numeric rating to 1 decimal place using Intl.NumberFormat.
 */
export function formatRating(value: number | null | undefined): string {
  const numeric =
    typeof value === "number" && Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat(undefined, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(numeric);
}

/**
 * Format an integer count with locale grouping (and optional compact notation for >=100k).
 */
export function formatCount(
  value: number | null | undefined,
  compact = false,
): string {
  const numeric =
    typeof value === "number" && Number.isFinite(value) ? value : 0;
  if (compact && Math.abs(numeric) >= 100_000) {
    return new Intl.NumberFormat(undefined, {
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(numeric);
  }
  return new Intl.NumberFormat(undefined).format(numeric);
}

/**
 * Format a count with proper singular/plural label using Intl.PluralRules.
 */
export function formatCountLabel(
  count: number | null | undefined,
  singular: string,
  plural = `${singular}s`,
  compact = false,
): string {
  const numeric =
    typeof count === "number" && Number.isFinite(count) ? count : 0;
  const rule = new Intl.PluralRules("en-US").select(Math.abs(numeric));
  const label = rule === "one" ? singular : plural;
  return `${formatCount(numeric, compact)} ${label}`;
}

function parseValidDate(
  value: Date | string | number | null | undefined,
): Date | null {
  if (value === null || value === undefined || value === "") return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

/**
 * Safely format a date, returning a fallback string for null/invalid inputs.
 */
export function formatSafeDate(
  value: Date | string | number | null | undefined,
): string {
  const date = parseValidDate(value);
  if (!date) return "Unknown date";
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(
    date,
  );
}

/**
 * Format relative time up to 7 days ("just now" under 60s) and switch to an absolute date after 7 days.
 */
export function formatSafeRelativeTime(
  value: Date | string | number | null | undefined,
): string {
  const date = parseValidDate(value);
  if (!date) return "Unknown date";

  const diffSeconds = Math.round((date.getTime() - Date.now()) / 1000);
  const absSeconds = Math.abs(diffSeconds);

  if (absSeconds < 60) return "just now";

  const rtf = new Intl.RelativeTimeFormat(undefined, { numeric: "auto" });
  if (absSeconds < 3600) {
    return rtf.format(Math.round(diffSeconds / 60), "minute");
  }
  if (absSeconds < 86400) {
    return rtf.format(Math.round(diffSeconds / 3600), "hour");
  }
  if (absSeconds <= 86400 * 7) {
    return rtf.format(Math.round(diffSeconds / 86400), "day");
  }
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(
    date,
  );
}
