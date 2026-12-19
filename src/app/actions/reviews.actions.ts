"use server";

import { desc, eq, inArray, sql } from "drizzle-orm";
import { withRlsDb } from "@/drizzle/db";
import { reviews, reviewVotes, users } from "@/drizzle/schema";
import { requireAuthUser } from "@/lib/auth/session";
import {
  type CampusTopicId,
  isVerifiedCampusEmail,
  parseCampusTopic,
} from "@/lib/campus-topics";
import {
  parseSentimentTierId,
  type SentimentTierId,
} from "@/lib/sentiment-tiers";

export interface UniversityReviewItem {
  id: number;
  verdict: SentimentTierId;
  topic: CampusTopicId | null;
  content: string;
  votes: number;
  hasVoted: boolean;
  isOwner: boolean;
  isVerifiedStudent: boolean;
  created_at: Date | null;
  updated_at: Date | null;
  users: {
    email: string;
  };
}

export async function getReviews(
  universityId: string,
): Promise<UniversityReviewItem[]> {
  const user = await requireAuthUser();
  const parsedUniversityId = Number.parseInt(universityId, 10);
  if (!Number.isInteger(parsedUniversityId) || parsedUniversityId <= 0) {
    return [];
  }

  try {
    return await withRlsDb({ userId: user.id }, async (tx) => {
      const rows = await tx
        .select({
          id: reviews.reviewId,
          authId: reviews.authId,
          verdict: reviews.verdict,
          topic: reviews.topic,
          content: reviews.content,
          baseVotes: reviews.votes,
          created_at: reviews.createdAt,
          updated_at: reviews.updatedAt,
          authorName: users.name,
          authorEmail: users.emailId,
        })
        .from(reviews)
        .leftJoin(users, eq(reviews.authId, users.authId))
        .where(eq(reviews.universityId, parsedUniversityId))
        .orderBy(desc(reviews.createdAt), desc(reviews.reviewId));

      if (rows.length === 0) {
        return [];
      }

      const reviewIds = rows.map((row) => row.id);
      const voteRows = await tx
        .select({
          reviewId: reviewVotes.reviewId,
          count: sql<number>`COUNT(*)`,
          hasVoted: sql<boolean>`COALESCE(BOOL_OR(${reviewVotes.authId} = ${user.id}), false)`,
        })
        .from(reviewVotes)
        .where(inArray(reviewVotes.reviewId, reviewIds))
        .groupBy(reviewVotes.reviewId);

      const voteMap = new Map<number, { count: number; hasVoted: boolean }>();
      for (const vote of voteRows) {
        voteMap.set(vote.reviewId, {
          count: Number(vote.count) || 0,
          hasVoted: Boolean(vote.hasVoted),
        });
      }

      return rows.map(
        ({
          authId,
          authorName,
          authorEmail,
          baseVotes,
          topic,
          verdict,
          ...review
        }) => {
          const voteSummary = voteMap.get(review.id);
          return {
            ...review,
            verdict: parseSentimentTierId(verdict) ?? "mixed",
            topic: parseCampusTopic(topic),
            votes: Number(baseVotes ?? 0) + (voteSummary?.count ?? 0),
            hasVoted: voteSummary?.hasVoted ?? false,
            isOwner: authId === user.id,
            isVerifiedStudent: isVerifiedCampusEmail(authorEmail),
            // Expose a public author handle rather than full user email PII.
            users: {
              email: authorName?.trim() || "anonymous",
            },
          };
        },
      );
    });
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
