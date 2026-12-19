"use server";

import { and, asc, desc, eq, inArray, sql } from "drizzle-orm";
import { withRlsDb } from "@/drizzle/db";
import {
  comments,
  commentVotes,
  posts,
  postVotes,
  users,
} from "@/drizzle/schema";
import { requireAuthUser } from "@/lib/auth/session";
import {
  type CampusTopicId,
  isVerifiedCampusEmail,
  parseCampusTopic,
} from "@/lib/campus-topics";

export interface UniversityDiscussionItem {
  id: number;
  title: string;
  topic: CampusTopicId | null;
  content: string;
  created_at: Date;
  updated_at: Date;
  vote_count: number;
  hasUpvoted: boolean;
  comment_count: number;
  isOwner: boolean;
  isVerifiedStudent: boolean;
  users: {
    email: string;
  };
}

export interface DiscussionReplyItem {
  id: number;
  postId: number;
  parentCommentId: number | null;
  content: string;
  created_at: Date;
  voteCount: number;
  hasUpvoted: boolean;
  isOwner: boolean;
  isVerifiedStudent: boolean;
  authorHandle: string;
}

export async function getPosts(
  universityId: string,
): Promise<UniversityDiscussionItem[]> {
  const user = await requireAuthUser();
  const parsedUniversityId = Number.parseInt(universityId, 10);
  if (!Number.isInteger(parsedUniversityId) || parsedUniversityId <= 0) {
    return [];
  }

  try {
    return await withRlsDb({ userId: user.id }, async (tx) => {
      const rows = await tx
        .select({
          id: posts.postId,
          authId: posts.authId,
          title: posts.title,
          topic: posts.topic,
          content: posts.content,
          created_at: posts.createdAt,
          updated_at: posts.updatedAt,
          authorName: users.name,
          authorEmail: users.emailId,
        })
        .from(posts)
        .leftJoin(users, eq(posts.authId, users.authId))
        .where(eq(posts.universityId, parsedUniversityId))
        .orderBy(desc(posts.createdAt), desc(posts.postId));

      if (rows.length === 0) {
        return [];
      }

      const postIds = rows.map((row) => row.id);

      const [voteRows, replyCountRows] = await Promise.all([
        tx
          .select({
            postId: postVotes.postId,
            upvotes: sql<number>`COUNT(*) FILTER (WHERE ${postVotes.isUpvote} = true)`,
            downvotes: sql<number>`COUNT(*) FILTER (WHERE ${postVotes.isUpvote} = false)`,
            hasUpvoted: sql<boolean>`COALESCE(BOOL_OR(${postVotes.authId} = ${user.id} AND ${postVotes.isUpvote} = true), false)`,
          })
          .from(postVotes)
          .where(inArray(postVotes.postId, postIds))
          .groupBy(postVotes.postId),
        tx
          .select({
            postId: comments.postId,
            count: sql<number>`COUNT(*)`,
          })
          .from(comments)
          .where(inArray(comments.postId, postIds))
          .groupBy(comments.postId),
      ]);

      const voteMap = new Map<
        number,
        { voteCount: number; hasUpvoted: boolean }
      >();
      for (const vote of voteRows) {
        const up = Number(vote.upvotes) || 0;
        const down = Number(vote.downvotes) || 0;
        voteMap.set(vote.postId, {
          voteCount: up - down,
          hasUpvoted: Boolean(vote.hasUpvoted),
        });
      }

      const replyCountMap = new Map<number, number>();
      for (const row of replyCountRows) {
        replyCountMap.set(row.postId, Number(row.count) || 0);
      }

      return rows.map(({ authId, authorName, authorEmail, topic, ...post }) => {
        const voteSummary = voteMap.get(post.id);
        return {
          ...post,
          topic: parseCampusTopic(topic),
          vote_count: voteSummary?.voteCount ?? 0,
          hasUpvoted: voteSummary?.hasUpvoted ?? false,
          comment_count: replyCountMap.get(post.id) ?? 0,
          isOwner: authId === user.id,
          isVerifiedStudent: isVerifiedCampusEmail(authorEmail),
          users: {
            email: authorName?.trim() || "anonymous",
          },
        };
      });
    });
  } catch (error) {
    console.error(
      `Error fetching posts for university ${universityId}:`,
      error,
    );
    throw new Error(
      `Failed to fetch university posts: ${error instanceof Error ? error.message : "Unknown error"}`,
    );
  }
}

export async function getDiscussionReplies(
  postId: number,
): Promise<DiscussionReplyItem[]> {
  const user = await requireAuthUser();
  if (!Number.isInteger(postId) || postId <= 0) {
    return [];
  }

  try {
    return await withRlsDb({ userId: user.id }, async (tx) => {
      const rows = await tx
        .select({
          id: comments.commentId,
          authId: comments.authId,
          postId: comments.postId,
          parentCommentId: comments.parentCommentId,
          content: comments.content,
          created_at: comments.createdAt,
          authorName: users.name,
          authorEmail: users.emailId,
        })
        .from(comments)
        .leftJoin(users, eq(comments.authId, users.authId))
        .where(and(eq(comments.postId, postId)))
        .orderBy(asc(comments.createdAt), asc(comments.commentId));

      if (rows.length === 0) {
        return [];
      }

      const commentIds = rows.map((row) => row.id);
      const voteRows = await tx
        .select({
          commentId: commentVotes.commentId,
          upvotes: sql<number>`COUNT(*) FILTER (WHERE ${commentVotes.isUpvote} = true)`,
          downvotes: sql<number>`COUNT(*) FILTER (WHERE ${commentVotes.isUpvote} = false)`,
          hasUpvoted: sql<boolean>`COALESCE(BOOL_OR(${commentVotes.authId} = ${user.id} AND ${commentVotes.isUpvote} = true), false)`,
        })
        .from(commentVotes)
        .where(inArray(commentVotes.commentId, commentIds))
        .groupBy(commentVotes.commentId);

      const voteMap = new Map<
        number,
        { voteCount: number; hasUpvoted: boolean }
      >();
      for (const vote of voteRows) {
        const up = Number(vote.upvotes) || 0;
        const down = Number(vote.downvotes) || 0;
        voteMap.set(vote.commentId, {
          voteCount: up - down,
          hasUpvoted: Boolean(vote.hasUpvoted),
        });
      }

      return rows.map(({ authId, authorName, authorEmail, ...reply }) => {
        const voteSummary = voteMap.get(reply.id);
        return {
          ...reply,
          voteCount: voteSummary?.voteCount ?? 0,
          hasUpvoted: voteSummary?.hasUpvoted ?? false,
          isOwner: authId === user.id,
          isVerifiedStudent: isVerifiedCampusEmail(authorEmail),
          authorHandle: authorName?.trim() || "student",
        };
      });
    });
  } catch (error) {
    console.error(`Error fetching replies for discussion ${postId}:`, error);
    throw new Error("Failed to fetch discussion replies");
  }
}
