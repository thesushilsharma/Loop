"use server";

import { eq } from "drizzle-orm";
import { withRlsDb } from "@/drizzle/db";
import { reviews, users } from "@/drizzle/schema";
import { requireAuthUser } from "@/lib/auth/session";

export async function getReviews(universityId: string) {
  const user = await requireAuthUser();
  const parsedUniversityId = Number.parseInt(universityId, 10);
  if (!Number.isInteger(parsedUniversityId) || parsedUniversityId <= 0) {
    return [];
  }

  try {
    const rows = await withRlsDb({ userId: user.id }, (tx) =>
      tx
        .select({
          id: reviews.reviewId,
          rating: reviews.rating,
          content: reviews.content,
          votes: reviews.votes,
          created_at: reviews.createdAt,
          updated_at: reviews.updatedAt,
          authorName: users.name,
        })
        .from(reviews)
        .leftJoin(users, eq(reviews.authId, users.authId))
        .where(eq(reviews.universityId, parsedUniversityId)),
    );

    return rows.map(({ authorName, ...review }) => ({
      ...review,
      // Expose a public author handle rather than full user email PII.
      users: {
        email: authorName?.trim() || "anonymous",
      },
    }));
  } catch (error) {
    console.error(
      `Error fetching reviews for university ${universityId}:`,
      error,
    );
    throw new Error(
      `Failed to fetch university reviews: ${error instanceof Error ? error.message : "Unknown error"}`,
    );
  }
}
