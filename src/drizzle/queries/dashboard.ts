import "server-only";

import { desc, eq, sql } from "drizzle-orm";
import {
  getReputationLevel,
  type ReputationLevel,
} from "@/components/reputation-badge";
import { withRlsDb } from "@/drizzle/db";
import { reviewVerdictAvgSql } from "@/drizzle/queries/uni";
import {
  bookmarks,
  comments,
  posts,
  reviews,
  universities,
  users,
} from "@/drizzle/schema";
import { requireAuthUser } from "@/lib/auth/session";
import {
  getVerdictScore,
  parseSentimentTierId,
  resolveCampusVerdict,
  type SentimentTierId,
} from "@/lib/sentiment-tiers";
import { parseTuitionTier, type TuitionTierId } from "@/lib/tuition-tiers";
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
  verdictTier?: SentimentTierId;
  href?: string;
}

export interface DashboardUniversityItem {
  universityId?: number;
  name: string;
  region?: string;
  country?: string;
  studentCount?: string | null;
  tuitionTier?: TuitionTierId | null;
  tuitionRange?: string | null;
  featured?: boolean;
  verdict: SentimentTierId | null;
  reviews: number;
  href?: string;
}

export interface DashboardRegionSummary {
  region: string;
  campusCount: number;
  reviewCount: number;
}

export interface DashboardOverview {
  regions: DashboardRegionSummary[];
}

export interface DashboardContributorSpotlight {
  id: string;
  name: string;
  points: number;
  level: ReputationLevel;
  isSelf: boolean;
}

export interface DashboardSavedUniversity {
  universityId: number;
  title: string;
  region: string;
  country: string;
  studentCount: string | null;
  tuitionTier?: TuitionTierId | null;
  tuitionRange?: string | null;
  verdict: SentimentTierId | null;
}

export interface DashboardData {
  stats: DashboardStats;
  overview: DashboardOverview;
  topContributors: DashboardContributorSpotlight[];
  recentActivity: DashboardActivityItem[];
  universities: DashboardUniversityItem[];
  savedUniversities: DashboardSavedUniversity[];
}

export async function getDashboardData(): Promise<DashboardData> {
  const user = await requireAuthUser();

  return withRlsDb({ userId: user.id }, async (tx) => {
    const [
      trendingRows,
      recentReviews,
      recentPosts,
      recentComments,
      allUsers,
      reviewCounts,
      postCounts,
      commentCounts,
      savedRows,
    ] = await Promise.all([
      tx
        .select({
          universityId: universities.universityId,
          title: universities.title,
          region: universities.region,
          country: universities.country,
          studentCount: universities.studentCount,
          tuitionTier: universities.tuitionTier,
          tuitionRange: universities.tuitionRange,
          featured: universities.featured,
          liveVerdictAvg: reviewVerdictAvgSql(),
          reviewCount: sql<number>`COUNT(${reviews.reviewId})::int`,
        })
        .from(universities)
        .leftJoin(reviews, eq(universities.universityId, reviews.universityId))
        .groupBy(universities.universityId)
        .orderBy(
          desc(sql`COUNT(${reviews.reviewId})`),
          desc(universities.featured),
          universities.universityId,
        ),
      tx
        .select({
          reviewId: reviews.reviewId,
          verdict: reviews.verdict,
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
      tx
        .select({
          universityId: universities.universityId,
          title: universities.title,
          region: universities.region,
          country: universities.country,
          studentCount: universities.studentCount,
          tuitionTier: universities.tuitionTier,
          tuitionRange: universities.tuitionRange,
          bookmarkedAt: bookmarks.createdAt,
        })
        .from(bookmarks)
        .innerJoin(
          universities,
          eq(bookmarks.universityId, universities.universityId),
        )
        .where(eq(bookmarks.authId, user.id))
        .orderBy(desc(bookmarks.createdAt))
        .limit(6),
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

    const topContributors: DashboardContributorSpotlight[] = allUsers
      .map((u) => {
        const points = pointsByUser.get(u.authId) ?? 0;
        return {
          id: u.id,
          name: u.name.trim() || "Student",
          points,
          level: getReputationLevel(points),
          isSelf: u.authId === user.id,
        };
      })
      .filter((c) => c.points > 0)
      .sort((a, b) => b.points - a.points)
      .slice(0, 3);

    // Aggregate regional overview metrics directly from campus rows
    const regionAccumulator = new Map<
      string,
      {
        campusCount: number;
        reviewCount: number;
      }
    >();

    const resolvedUniversities = trendingRows.map((uni) => {
      const revCount = Number(uni.reviewCount ?? 0);
      const verdict = resolveCampusVerdict({
        liveReviewCount: revCount,
        liveVerdictAvg: uni.liveVerdictAvg,
      });

      const regionKey = uni.region.trim() || uni.country.trim();
      const existing = regionAccumulator.get(regionKey) ?? {
        campusCount: 0,
        reviewCount: 0,
      };
      existing.campusCount += 1;
      existing.reviewCount += revCount;
      regionAccumulator.set(regionKey, existing);

      return {
        universityId: uni.universityId,
        name: uni.title,
        region: uni.region,
        country: uni.country,
        studentCount: uni.studentCount,
        tuitionTier: parseTuitionTier(uni.tuitionTier),
        tuitionRange: uni.tuitionRange,
        featured: uni.featured,
        verdict,
        reviews: revCount,
        href: `/account/uni/${uni.universityId}`,
      };
    });

    resolvedUniversities.sort(
      (a, b) =>
        b.reviews - a.reviews ||
        getVerdictScore(b.verdict) - getVerdictScore(a.verdict) ||
        Number(Boolean(b.featured)) - Number(Boolean(a.featured)) ||
        (a.universityId ?? 0) - (b.universityId ?? 0),
    );

    const regions: DashboardRegionSummary[] = Array.from(
      regionAccumulator.entries(),
    )
      .map(([region, acc]) => ({
        region,
        campusCount: acc.campusCount,
        reviewCount: acc.reviewCount,
      }))
      .sort(
        (a, b) =>
          b.campusCount - a.campusCount || b.reviewCount - a.reviewCount,
      )
      .slice(0, 5);

    const activityTimeline: Array<{
      timestamp: number;
      item: DashboardActivityItem;
    }> = [];

    for (const row of recentReviews) {
      const actor = row.authorName?.trim() || "A student";
      const verdictTier = parseSentimentTierId(row.verdict) ?? undefined;
      activityTimeline.push({
        timestamp: row.createdAt ? new Date(row.createdAt).getTime() : 0,
        item: {
          text: `${actor} reviewed ${row.universityTitle}`,
          time: formatSafeRelativeTime(row.createdAt),
          type: "review",
          verdictTier,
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

    const verdictByUniversityId = new Map<number, SentimentTierId | null>(
      resolvedUniversities.map((row) => [row.universityId, row.verdict]),
    );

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
      overview: {
        regions,
      },
      topContributors,
      recentActivity: activityTimeline.slice(0, 12).map((entry) => entry.item),
      universities: resolvedUniversities.slice(0, 9),
      savedUniversities: savedRows.map((row) => ({
        universityId: row.universityId,
        title: row.title,
        region: row.region,
        country: row.country,
        studentCount: row.studentCount,
        tuitionTier: parseTuitionTier(row.tuitionTier),
        tuitionRange: row.tuitionRange,
        verdict: verdictByUniversityId.get(row.universityId) ?? null,
      })),
    };
  });
}
