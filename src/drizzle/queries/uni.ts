import "server-only";

import { and, asc, eq, inArray, sql } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { withPublicCatalogDb, withRlsDb } from "@/drizzle/db";
import { bookmarks, posts, reviews, universities } from "@/drizzle/schema";
import { requireAuthUser } from "@/lib/auth/session";
import {
  getAggregateVerdict,
  parseSentimentTierId,
  resolveCampusVerdict,
  type SentimentTierId,
} from "@/lib/sentiment-tiers";
import { parseTuitionTier, type TuitionTierId } from "@/lib/tuition-tiers";

export const reviewVerdictAvgSql = () =>
  sql<
    number | null
  >`AVG(CASE ${reviews.verdict} WHEN 'top-pick' THEN 4 WHEN 'go-for-it' THEN 3 WHEN 'mixed' THEN 2 WHEN 'skip' THEN 1 ELSE NULL END)::float`;

export interface PublicLandingUniversity {
  universityId: number;
  title: string;
  country: string;
  region: string;
  address: string;
  imageUrl: string | null;
  studentCount: string | null;
  tuitionTier: TuitionTierId | null;
  tuitionRange: string | null;
  featured: boolean;
  verdict: SentimentTierId | null;
  reviewCount: number;
}

interface LandingUniversityRow {
  university_id: number | string;
  title: string;
  country: string;
  region: string;
  address: string;
  image_url: string | null;
  student_count: string | null;
  tuition_tier: string | null;
  tuition_range: string | null;
  featured: boolean;
  verdict: string | null;
  review_count: number | string | null;
}

/**
 * Fetches non-PII public university summary rows via the `SECURITY DEFINER`
 * `get_public_landing_universities` catalog function under `loop_app` (`NOBYPASSRLS`),
 * keeping all base table RLS policies strictly authenticated-only.
 */
export async function getPublicLandingUniversities(
  limit = 14,
): Promise<PublicLandingUniversity[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("landing-universities");

  const safeLimit = Math.max(1, Math.min(Math.trunc(limit), 50));

  const res = await withPublicCatalogDb((tx) =>
    tx.execute(
      sql`SELECT
            university_id,
            title,
            country,
            region,
            address,
            image_url,
            student_count,
            tuition_tier,
            tuition_range,
            featured,
            verdict,
            review_count
          FROM public.get_public_landing_universities(${safeLimit})`,
    ),
  );

  const rows = (res.rows ?? []) as unknown as LandingUniversityRow[];

  return rows.map((row) => ({
    universityId: Number(row.university_id),
    title: row.title,
    country: row.country,
    region: row.region,
    address: row.address,
    imageUrl: row.image_url,
    studentCount: row.student_count,
    tuitionTier: parseTuitionTier(row.tuition_tier),
    tuitionRange: row.tuition_range,
    featured: Boolean(row.featured),
    verdict: parseSentimentTierId(row.verdict),
    reviewCount: Number(row.review_count ?? 0),
  }));
}

export async function getAllUniversities() {
  const user = await requireAuthUser();

  try {
    const [result, bookmarkRows] = await withRlsDb({ userId: user.id }, (tx) =>
      Promise.all([
        tx
          .select({
            universityId: universities.universityId,
            title: universities.title,
            description: universities.description,
            country: universities.country,
            region: universities.region,
            address: universities.address,
            maps: universities.maps,
            imageUrl: universities.imageUrl,
            websiteLink: universities.websiteLink,
            linkedinLink: universities.linkedinLink,
            studentCount: universities.studentCount,
            tuitionTier: universities.tuitionTier,
            tuitionRange: universities.tuitionRange,
            featured: universities.featured,
            createdAt: universities.createdAt,
            reviewCount: sql<number>`COUNT(${reviews.reviewId})::int`,
            liveVerdictAvg: reviewVerdictAvgSql(),
          })
          .from(universities)
          .leftJoin(
            reviews,
            eq(universities.universityId, reviews.universityId),
          )
          .groupBy(universities.universityId),
        tx
          .select({ universityId: bookmarks.universityId })
          .from(bookmarks)
          .where(eq(bookmarks.authId, user.id)),
      ]),
    );

    const bookmarkedSet = new Set(bookmarkRows.map((row) => row.universityId));

    return result.map((uni) => {
      const reviewCount = Number(uni.reviewCount ?? 0);
      return {
        ...uni,
        tuitionTier: parseTuitionTier(uni.tuitionTier),
        reviewCount,
        verdict: resolveCampusVerdict({
          liveReviewCount: reviewCount,
          liveVerdictAvg: uni.liveVerdictAvg,
        }),
        isBookmarked: bookmarkedSet.has(uni.universityId),
      };
    });
  } catch (error) {
    console.error("Error fetching universities:", error);
    throw error;
  }
}

export async function getUniversityById(university_id: number) {
  const user = await requireAuthUser();

  if (!Number.isInteger(university_id) || university_id <= 0) {
    return null;
  }

  try {
    const [result, bookmarkRows] = await withRlsDb({ userId: user.id }, (tx) =>
      Promise.all([
        tx
          .select({
            universityId: universities.universityId,
            title: universities.title,
            description: universities.description,
            country: universities.country,
            region: universities.region,
            address: universities.address,
            maps: universities.maps,
            imageUrl: universities.imageUrl,
            websiteLink: universities.websiteLink,
            linkedinLink: universities.linkedinLink,
            studentCount: universities.studentCount,
            tuitionTier: universities.tuitionTier,
            tuitionRange: universities.tuitionRange,
            featured: universities.featured,
            createdAt: universities.createdAt,
            reviewCount: sql<number>`COUNT(${reviews.reviewId})::int`,
            liveVerdictAvg: reviewVerdictAvgSql(),
          })
          .from(universities)
          .leftJoin(
            reviews,
            eq(universities.universityId, reviews.universityId),
          )
          .where(eq(universities.universityId, university_id))
          .groupBy(universities.universityId),
        tx
          .select({ bookmarkId: bookmarks.bookmarkId })
          .from(bookmarks)
          .where(
            and(
              eq(bookmarks.authId, user.id),
              eq(bookmarks.universityId, university_id),
            ),
          ),
      ]),
    );

    if (result.length === 0) {
      return null;
    }

    const university = result[0];
    const reviewCount = Number(university.reviewCount ?? 0);
    return {
      ...university,
      tuitionTier: parseTuitionTier(university.tuitionTier),
      reviewCount,
      verdict: resolveCampusVerdict({
        liveReviewCount: reviewCount,
        liveVerdictAvg: university.liveVerdictAvg,
      }),
      isBookmarked: bookmarkRows.length > 0,
    };
  } catch (error) {
    console.error("Error fetching university by ID:", error);
    throw error;
  }
}

export interface ComparisonOption {
  universityId: number;
  title: string;
  region: string;
  country: string;
}

export interface ComparisonUniversity {
  universityId: number;
  title: string;
  country: string;
  region: string;
  address: string;
  imageUrl: string | null;
  websiteLink: string;
  linkedinLink: string | null;
  studentCount: string | null;
  tuitionTier: TuitionTierId | null;
  tuitionRange: string | null;
  verdict: SentimentTierId | null;
  liveReviewCount: number;
  discussionCount: number;
  tierCounts: Record<SentimentTierId, number>;
}

export async function getUniversityComparisonOptions(): Promise<
  ComparisonOption[]
> {
  const user = await requireAuthUser();

  return withRlsDb({ userId: user.id }, (tx) =>
    tx
      .select({
        universityId: universities.universityId,
        title: universities.title,
        region: universities.region,
        country: universities.country,
      })
      .from(universities)
      .orderBy(asc(universities.title)),
  );
}

export async function getUniversitiesForComparison(
  ids: number[],
): Promise<ComparisonUniversity[]> {
  const user = await requireAuthUser();
  const cleanIds = Array.from(
    new Set(ids.filter((id) => Number.isInteger(id) && id > 0)),
  ).slice(0, 3);

  if (cleanIds.length === 0) {
    return [];
  }

  return withRlsDb({ userId: user.id }, async (tx) => {
    const [uniRows, reviewRows, postCountRows] = await Promise.all([
      tx
        .select({
          universityId: universities.universityId,
          title: universities.title,
          country: universities.country,
          region: universities.region,
          address: universities.address,
          imageUrl: universities.imageUrl,
          websiteLink: universities.websiteLink,
          linkedinLink: universities.linkedinLink,
          studentCount: universities.studentCount,
          tuitionTier: universities.tuitionTier,
          tuitionRange: universities.tuitionRange,
        })
        .from(universities)
        .where(inArray(universities.universityId, cleanIds)),
      tx
        .select({
          universityId: reviews.universityId,
          verdict: reviews.verdict,
        })
        .from(reviews)
        .where(inArray(reviews.universityId, cleanIds)),
      tx
        .select({
          universityId: posts.universityId,
          count: sql<number>`COUNT(*)`,
        })
        .from(posts)
        .where(inArray(posts.universityId, cleanIds))
        .groupBy(posts.universityId),
    ]);

    const reviewStatsMap = new Map<
      number,
      {
        verdicts: SentimentTierId[];
        tierCounts: Record<SentimentTierId, number>;
      }
    >();

    for (const row of reviewRows) {
      const verdict = parseSentimentTierId(row.verdict);
      if (!verdict) continue;
      const entry = reviewStatsMap.get(row.universityId) ?? {
        verdicts: [],
        tierCounts: {
          skip: 0,
          mixed: 0,
          "go-for-it": 0,
          "top-pick": 0,
        },
      };
      entry.verdicts.push(verdict);
      entry.tierCounts[verdict] += 1;
      reviewStatsMap.set(row.universityId, entry);
    }

    const postCountMap = new Map<number, number>();
    for (const row of postCountRows) {
      postCountMap.set(row.universityId, Number(row.count) || 0);
    }

    const uniById = new Map(uniRows.map((uni) => [uni.universityId, uni]));

    return cleanIds
      .map((id) => uniById.get(id))
      .filter((uni): uni is NonNullable<typeof uni> => Boolean(uni))
      .map((uni) => {
        const stats = reviewStatsMap.get(uni.universityId);
        const verdicts = stats?.verdicts ?? [];

        return {
          ...uni,
          tuitionTier: parseTuitionTier(uni.tuitionTier),
          verdict: getAggregateVerdict(verdicts),
          liveReviewCount: verdicts.length,
          discussionCount: postCountMap.get(uni.universityId) ?? 0,
          tierCounts: stats?.tierCounts ?? {
            skip: 0,
            mixed: 0,
            "go-for-it": 0,
            "top-pick": 0,
          },
        };
      });
  });
}
