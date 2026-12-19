import "server-only";

import { and, asc, eq, inArray, sql } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { withPublicCatalogDb, withRlsDb } from "@/drizzle/db";
import { bookmarks, posts, reviews, universities } from "@/drizzle/schema";
import { requireAuthUser } from "@/lib/auth/session";
import { getReviewTierId, type SentimentTierId } from "@/lib/sentiment-tiers";

export interface PublicLandingUniversity {
  universityId: number;
  title: string;
  country: string;
  region: string;
  address: string;
  imageUrl: string | null;
  studentCount: string | null;
  featured: boolean;
  averageRating: number;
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
  featured: boolean;
  average_rating: number | string | null;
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
            featured,
            average_rating,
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
    featured: Boolean(row.featured),
    averageRating: Number(row.average_rating ?? 0),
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
            featured: universities.featured,
            catalogRating: universities.catalogRating,
            catalogReviewCount: universities.catalogReviewCount,
            createdAt: universities.createdAt,
            reviewCount:
              sql<number>`CASE WHEN COUNT(${reviews.reviewId}) > 0 THEN COUNT(${reviews.reviewId})::int ELSE COALESCE(${universities.catalogReviewCount}, 0) END`.as(
                "review_count",
              ),
            averageRating:
              sql<number>`CASE WHEN COUNT(${reviews.reviewId}) > 0 THEN ROUND(AVG(${reviews.rating})::numeric, 1)::float ELSE COALESCE(${universities.catalogRating}, 0) END`.as(
                "average_rating",
              ),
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

    return result.map((uni) => ({
      ...uni,
      reviewCount: Number(uni.reviewCount ?? 0),
      rating: uni.averageRating || 0,
      isBookmarked: bookmarkedSet.has(uni.universityId),
    }));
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
            featured: universities.featured,
            catalogRating: universities.catalogRating,
            catalogReviewCount: universities.catalogReviewCount,
            createdAt: universities.createdAt,
            averageRating:
              sql<number>`CASE WHEN COUNT(${reviews.reviewId}) > 0 THEN ROUND(AVG(${reviews.rating})::numeric, 1)::float ELSE COALESCE(${universities.catalogRating}, 0) END`.as(
                "average_rating",
              ),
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
    return {
      ...university,
      rating: university.averageRating || 0,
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
  rating: number;
  catalogRating: number | null;
  catalogReviewCount: number;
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
          catalogRating: universities.catalogRating,
          catalogReviewCount: universities.catalogReviewCount,
        })
        .from(universities)
        .where(inArray(universities.universityId, cleanIds)),
      tx
        .select({
          universityId: reviews.universityId,
          rating: reviews.rating,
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
        count: number;
        ratingSum: number;
        tierCounts: Record<SentimentTierId, number>;
      }
    >();

    for (const row of reviewRows) {
      const entry = reviewStatsMap.get(row.universityId) ?? {
        count: 0,
        ratingSum: 0,
        tierCounts: {
          skip: 0,
          mixed: 0,
          "go-for-it": 0,
          "top-pick": 0,
        },
      };
      entry.count += 1;
      entry.ratingSum += row.rating;
      entry.tierCounts[getReviewTierId(row.rating)] += 1;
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
        const liveReviewCount = stats?.count ?? 0;
        const rating =
          liveReviewCount > 0 && stats
            ? Math.round((stats.ratingSum / liveReviewCount) * 10) / 10
            : Number(uni.catalogRating ?? 0);

        return {
          ...uni,
          rating,
          liveReviewCount,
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
