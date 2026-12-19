import {
  parseAsArrayOf,
  parseAsBoolean,
  parseAsInteger,
  parseAsString,
  parseAsStringLiteral,
} from "nuqs";
import { CAMPUS_TOPIC_IDS } from "@/lib/campus-topics";

export const UNI_SORT_OPTIONS = ["name", "rating"] as const;
export type UniSortOption = (typeof UNI_SORT_OPTIONS)[number];

export const uniSearchParams = {
  query: parseAsString.withDefault(""),
  sortBy: parseAsStringLiteral(UNI_SORT_OPTIONS),
  saved: parseAsBoolean.withDefault(false),
  page: parseAsInteger.withDefault(1),
};

export const SUGGESTION_SORT_OPTIONS = ["latest", "top"] as const;
export type SuggestionSortOption = (typeof SUGGESTION_SORT_OPTIONS)[number];

export const suggestionSearchParams = {
  q: parseAsString.withDefault(""),
  sort: parseAsStringLiteral(SUGGESTION_SORT_OPTIONS).withDefault("latest"),
  page: parseAsInteger.withDefault(1),
};

export const LEADERBOARD_CATEGORIES = [
  "reputation",
  "reviews",
  "posts",
  "comments",
] as const;
export type LeaderboardCategory = (typeof LEADERBOARD_CATEGORIES)[number];

export const leaderboardSearchParams = {
  tab: parseAsStringLiteral(LEADERBOARD_CATEGORIES).withDefault("reputation"),
  filter: parseAsString.withDefault(""),
  page: parseAsInteger.withDefault(1),
};

export const REVIEW_TIER_FILTERS = [
  "skip",
  "mixed",
  "go-for-it",
  "top-pick",
] as const;

export const REVIEW_SORT_OPTIONS = ["recent", "helpful"] as const;
export type ReviewSortOption = (typeof REVIEW_SORT_OPTIONS)[number];

export const reviewSearchParams = {
  tier: parseAsStringLiteral(REVIEW_TIER_FILTERS),
  topic: parseAsStringLiteral(CAMPUS_TOPIC_IDS),
  sort: parseAsStringLiteral(REVIEW_SORT_OPTIONS).withDefault("recent"),
};

export const DISCUSSION_SORT_OPTIONS = ["recent", "top"] as const;
export type DiscussionSortOption = (typeof DISCUSSION_SORT_OPTIONS)[number];

export const discussionSearchParams = {
  discussionTopic: parseAsStringLiteral(CAMPUS_TOPIC_IDS),
  discussionSort: parseAsStringLiteral(DISCUSSION_SORT_OPTIONS).withDefault(
    "recent",
  ),
};

export const compareSearchParams = {
  ids: parseAsArrayOf(parseAsInteger).withDefault([]),
};
