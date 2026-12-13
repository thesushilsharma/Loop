import "server-only";

import { eq, sql } from "drizzle-orm";
import { withRlsDb } from "@/drizzle/db";
import { reviews, universities } from "@/drizzle/schema";
import { requireAuthUser } from "@/lib/auth/session";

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
          createdAt: universities.createdAt,
          averageRating: sql<number>`COALESCE(AVG(${reviews.rating}), 0)`.as(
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
          createdAt: universities.createdAt,
          averageRating: sql<number>`COALESCE(AVG(${reviews.rating}), 0)`.as(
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
