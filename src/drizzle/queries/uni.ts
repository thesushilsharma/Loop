import "server-only";

import { eq, sql } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { withPublicCatalogDb, withRlsDb } from "@/drizzle/db";
import { reviews, universities } from "@/drizzle/schema";
import { requireAuthUser } from "@/lib/auth/session";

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
    const result = await withRlsDb({ userId: user.id }, (tx) =>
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
        .leftJoin(reviews, eq(universities.universityId, reviews.universityId))
        .groupBy(universities.universityId),
    );

    return result.map((uni) => ({
      ...uni,
      rating: uni.averageRating || 0,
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
    const result = await withRlsDb({ userId: user.id }, (tx) =>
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
        .leftJoin(reviews, eq(universities.universityId, reviews.universityId))
        .where(eq(universities.universityId, university_id))
        .groupBy(universities.universityId),
    );

    if (result.length === 0) {
      return null;
    }

    const university = result[0];
    return {
      ...university,
      rating: university.averageRating || 0,
    };
  } catch (error) {
    console.error("Error fetching university by ID:", error);
    throw error;
  }
}
