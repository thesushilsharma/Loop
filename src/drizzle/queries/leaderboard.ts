import "server-only";

import { sql } from "drizzle-orm";
import {
  getReputationLevel,
  type ReputationLevel,
} from "@/components/reputation-badge";
import { withRlsDb } from "@/drizzle/db";
import { comments, posts, reviews, users } from "@/drizzle/schema";
import { requireAuthUser } from "@/lib/auth/session";

export interface LeaderboardContributor {
  id: string;
  authId: string;
  name: string;
  reputationPoints: number;
  reputationLevel: ReputationLevel;
  reviewsCount: number;
  postsCount: number;
  commentsCount: number;
}

export async function getLeaderboardContributors(): Promise<
  LeaderboardContributor[]
> {
  const currentUser = await requireAuthUser();

  return withRlsDb({ userId: currentUser.id }, async (tx) => {
    const [allUsers, reviewCounts, postCounts, commentCounts] =
      await Promise.all([
        tx
          .select({
            id: users.id,
            authId: users.authId,
            name: users.name,
          })
          .from(users),
        tx
          .select({
            authId: reviews.authId,
            count: sql<number>`COUNT(*)`,
          })
          .from(reviews)
          .groupBy(reviews.authId),
        tx
          .select({
            authId: posts.authId,
            count: sql<number>`COUNT(*)`,
          })
          .from(posts)
          .groupBy(posts.authId),
        tx
          .select({
            authId: comments.authId,
            count: sql<number>`COUNT(*)`,
          })
          .from(comments)
          .groupBy(comments.authId),
      ]);

    const reviewMap = new Map<string, number>();
    const postMap = new Map<string, number>();
    const commentMap = new Map<string, number>();

    for (const row of reviewCounts) {
      reviewMap.set(row.authId, Number(row.count) || 0);
    }
    for (const row of postCounts) {
      postMap.set(row.authId, Number(row.count) || 0);
    }
    for (const row of commentCounts) {
      commentMap.set(row.authId, Number(row.count) || 0);
    }

    return allUsers
      .map((u) => {
        const reviewsCount = reviewMap.get(u.authId) ?? 0;
        const postsCount = postMap.get(u.authId) ?? 0;
        const commentsCount = commentMap.get(u.authId) ?? 0;
        const reputationPoints =
          reviewsCount * 25 + postsCount * 15 + commentsCount * 10;

        return {
          id: u.id,
          authId: u.authId,
          name: u.name.trim() || "Student",
          reputationPoints,
          reputationLevel: getReputationLevel(reputationPoints),
          reviewsCount,
          postsCount,
          commentsCount,
        };
      })
      .sort((a, b) => b.reputationPoints - a.reputationPoints)
      .slice(0, 50);
  });
}
