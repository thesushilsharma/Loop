import "server-only";

import { desc, eq, sql } from "drizzle-orm";
import {
  getReputationLevel,
  type ReputationLevel,
} from "@/components/reputation-badge";
import { withRlsDb } from "@/drizzle/db";
import {
  comments,
  posts,
  reviews,
  universities,
  users,
} from "@/drizzle/schema";
import { requireAuthUser } from "@/lib/auth/session";
import { formatSafeRelativeTime } from "@/lib/utils";

export interface DashboardStats {
  myReviewsCount: number;
  myPostsCount: number;
  myCommentsCount: number;
  myReputationPoints: number;
  myReputationLevel: ReputationLevel;
  myRank: number | null;
  totalUniversities: number;
}

export interface DashboardActivityItem {
  text: string;
  time: string;
  type: string;
  href?: string;
}

export interface DashboardUniversityItem {
  universityId?: number;
  name: string;
  region?: string;
  country?: string;
  studentCount?: string | null;
  featured?: boolean;
  rating: number;
  reviews: number;
  href?: string;
}

export interface DashboardData {
  stats: DashboardStats;
  recentActivity: DashboardActivityItem[];
  universities: DashboardUniversityItem[];
}

export async function getDashboardData(): Promise<DashboardData> {
  const user = await requireAuthUser();

  return withRlsDb({ userId: user.id }, async (tx) => {
    const [
      trendingRows,
      recentReviews,
      recentPosts,
      recentComments,
      reviewCounts,
      postCounts,
      commentCounts,
    ] = await Promise.all([
      tx
        .select({
          universityId: universities.universityId,
          title: universities.title,
          region: universities.region,
          country: universities.country,
          studentCount: universities.studentCount,
          featured: universities.featured,
          averageRating:
            sql<number>`CASE WHEN COUNT(${reviews.reviewId}) > 0 THEN ROUND(AVG(${reviews.rating})::numeric, 1)::float ELSE COALESCE(${universities.catalogRating}, 0) END`.as(
              "average_rating",
            ),
          reviewCount:
            sql<number>`CASE WHEN COUNT(${reviews.reviewId}) > 0 THEN COUNT(${reviews.reviewId})::int ELSE COALESCE(${universities.catalogReviewCount}, 0) END`.as(
              "review_count",
            ),
        })
        .from(universities)
        .leftJoin(reviews, eq(universities.universityId, reviews.universityId))
        .groupBy(universities.universityId)
        .orderBy(
          desc(sql`review_count`),
          desc(sql`average_rating`),
          desc(universities.featured),
          universities.universityId,
        ),
      tx
        .select({
          reviewId: reviews.reviewId,
          rating: reviews.rating,
          createdAt: reviews.createdAt,
          universityId: universities.universityId,
          universityTitle: universities.title,
          authorName: users.name,
        })
        .from(reviews)
        .innerJoin(
          universities,
          eq(reviews.universityId, universities.universityId),
        )
        .leftJoin(users, eq(reviews.authId, users.authId))
        .orderBy(desc(reviews.createdAt))
        .limit(6),
      tx
        .select({
          postId: posts.postId,
          title: posts.title,
          createdAt: posts.createdAt,
          authorName: users.name,
        })
        .from(posts)
        .leftJoin(users, eq(posts.authId, users.authId))
        .orderBy(desc(posts.createdAt))
        .limit(6),
      tx
        .select({
          commentId: comments.commentId,
          postId: comments.postId,
          postTitle: posts.title,
          createdAt: comments.createdAt,
          authorName: users.name,
        })
        .from(comments)
        .innerJoin(posts, eq(comments.postId, posts.postId))
        .leftJoin(users, eq(comments.authId, users.authId))
        .orderBy(desc(comments.createdAt))
        .limit(6),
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

    const pointsByUser = new Map<string, number>();
    const addPoints = (authId: string, points: number) => {
      pointsByUser.set(authId, (pointsByUser.get(authId) ?? 0) + points);
    };

    let myReviewsCount = 0;
    for (const row of reviewCounts) {
      const count = Number(row.count) || 0;
      addPoints(row.authId, count * 25);
      if (row.authId === user.id) myReviewsCount = count;
    }

    let myPostsCount = 0;
    for (const row of postCounts) {
      const count = Number(row.count) || 0;
      addPoints(row.authId, count * 15);
      if (row.authId === user.id) myPostsCount = count;
    }

    let myCommentsCount = 0;
    for (const row of commentCounts) {
      const count = Number(row.count) || 0;
      addPoints(row.authId, count * 10);
      if (row.authId === user.id) myCommentsCount = count;
    }

    const myReputationPoints =
      myReviewsCount * 25 + myPostsCount * 15 + myCommentsCount * 10;

    const sortedLeaderboardIds = Array.from(pointsByUser.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([authId]) => authId);
    const rankIdx = sortedLeaderboardIds.indexOf(user.id);
    const myRank = rankIdx >= 0 ? rankIdx + 1 : null;

    const activityTimeline: Array<{
      timestamp: number;
      item: DashboardActivityItem;
    }> = [];

    for (const row of recentReviews) {
      const actor = row.authorName?.trim() || "A student";
      activityTimeline.push({
        timestamp: row.createdAt ? new Date(row.createdAt).getTime() : 0,
        item: {
          text: `${actor} rated ${row.universityTitle} (${row.rating}/5)`,
          time: formatSafeRelativeTime(row.createdAt),
          type: "review",
          href: `/account/uni/${row.universityId}`,
        },
      });
    }

    for (const row of recentPosts) {
      const actor = row.authorName?.trim() || "A student";
      activityTimeline.push({
        timestamp: new Date(row.createdAt).getTime(),
        item: {
          text: `${actor} suggested: ${row.title}`,
          time: formatSafeRelativeTime(row.createdAt),
          type: "suggestion",
          href: `/account/suggest/${row.postId}`,
        },
      });
    }

    for (const row of recentComments) {
      const actor = row.authorName?.trim() || "A student";
      activityTimeline.push({
        timestamp: new Date(row.createdAt).getTime(),
        item: {
          text: `${actor} commented on "${row.postTitle}"`,
          time: formatSafeRelativeTime(row.createdAt),
          type: "comment",
          href: `/account/suggest/${row.postId}`,
        },
      });
    }

    activityTimeline.sort((a, b) => b.timestamp - a.timestamp);

    return {
      stats: {
        myReviewsCount,
        myPostsCount,
        myCommentsCount,
        myReputationPoints,
        myReputationLevel: getReputationLevel(myReputationPoints),
        myRank,
        totalUniversities: trendingRows.length,
      },
      recentActivity: activityTimeline.slice(0, 12).map((entry) => entry.item),
      universities: trendingRows.slice(0, 9).map((uni) => ({
        universityId: uni.universityId,
        name: uni.title,
        region: uni.region,
        country: uni.country,
        studentCount: uni.studentCount,
        featured: uni.featured,
        rating: Number(uni.averageRating ?? 0),
        reviews: Number(uni.reviewCount ?? 0),
        href: `/account/uni/${uni.universityId}`,
      })),
    };
  });
}
