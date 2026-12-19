export const CAMPUS_TOPIC_IDS = [
  "academics",
  "housing",
  "campus-life",
  "facilities",
  "careers",
] as const;

export type CampusTopicId = (typeof CAMPUS_TOPIC_IDS)[number];

export interface CampusTopicConfig {
  id: CampusTopicId;
  label: string;
}

export const CAMPUS_TOPICS: ReadonlyArray<CampusTopicConfig> = [
  { id: "academics", label: "Academics" },
  { id: "housing", label: "Housing" },
  { id: "campus-life", label: "Campus Life" },
  { id: "facilities", label: "Labs & Facilities" },
  { id: "careers", label: "Career & Co-op" },
];

export const CAMPUS_TOPIC_MAP: Record<CampusTopicId, CampusTopicConfig> = {
  academics: CAMPUS_TOPICS[0],
  housing: CAMPUS_TOPICS[1],
  "campus-life": CAMPUS_TOPICS[2],
  facilities: CAMPUS_TOPICS[3],
  careers: CAMPUS_TOPICS[4],
};

export function parseCampusTopic(
  raw: string | null | undefined,
): CampusTopicId | null {
  if (!raw) return null;
  const trimmed = raw.trim().toLowerCase();
  return (CAMPUS_TOPIC_IDS as readonly string[]).includes(trimmed)
    ? (trimmed as CampusTopicId)
    : null;
}

const ACADEMIC_DOMAIN_RE = /\.edu(?:\.[a-z]{2})?$|\.ac\.[a-z]{2}$/i;

/**
 * Checks whether an email address belongs to an academic institution domain
 * (e.g., `.edu`, `.edu.ae`, `.ac.ae`, `.ac.uk`). Computed strictly on the server
 * so raw user emails never leave server boundaries.
 */
export function isVerifiedCampusEmail(
  email: string | null | undefined,
): boolean {
  if (!email) return false;
  const atIdx = email.lastIndexOf("@");
  if (atIdx < 1) return false;
  const domain = email.slice(atIdx + 1).trim();
  return Boolean(domain && ACADEMIC_DOMAIN_RE.test(domain));
}
