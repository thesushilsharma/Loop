"use server";

import { and, desc, eq, inArray, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { withRlsDb } from "@/drizzle/db";
import { comments, commentVotes, users } from "@/drizzle/schema";
import { ensureAppUserInTx, getCurrentUser } from "@/lib/auth/session";
import {
  createSuggestionCommentSchema,
  deleteSuggestionCommentSchema,
  updateSuggestionCommentSchema,
  voteSuggestionCommentSchema,
} from "@/lib/schemas/suggestions";

// Create a new comment on a suggestion post
export async function createSuggestionComment(formData: FormData) {
  const user = await getCurrentUser();
  if (!user?.id) {
    return { error: "You must be logged in to comment" };
  }

  const rawData = {
    postId: formData.get("postId") as string,
    content: formData.get("content") as string,
  };

  const parsed = createSuggestionCommentSchema.safeParse(rawData);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message || "Invalid data",
    };
  }

  const { postId, content } = parsed.data;

  try {
    await withRlsDb({ userId: user.id }, async (tx) => {
      await ensureAppUserInTx(tx, user);

      await tx.insert(comments).values({
        authId: user.id,
        postId,
        content,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    });

    revalidatePath(`/account/suggest/${postId}`);
    return { success: true };
  } catch (error) {
    console.error("Error creating comment:", error);
    return { error: "Failed to create comment" };
  }
}

// Get comments for a suggestion post
export async function getSuggestionComments(postId: number) {
  const user = await getCurrentUser();
  if (!user?.id) {
    return [];
  }

  try {
    return await withRlsDb({ userId: user.id }, async (tx) => {
      const result = await tx
        .select({
          commentId: comments.commentId,
          authId: comments.authId,
          postId: comments.postId,
          content: comments.content,
          createdAt: comments.createdAt,
          updatedAt: comments.updatedAt,
          user: {
            name: users.name,
          },
        })
        .from(comments)
        .leftJoin(users, eq(comments.authId, users.authId))
        .where(eq(comments.postId, postId))
        .orderBy(desc(comments.createdAt));

      const commentIds = result.map((comment) => comment.commentId);
      if (commentIds.length === 0) {
        return [];
      }

      const [upvotesResult, downvotesResult] = await Promise.all([
        tx
          .select({
            commentId: commentVotes.commentId,
            count: sql<number>`COUNT(*)`,
          })
          .from(commentVotes)
          .where(
            and(
              inArray(commentVotes.commentId, commentIds),
              eq(commentVotes.isUpvote, true),
            ),
          )
          .groupBy(commentVotes.commentId),
        tx
          .select({
            commentId: commentVotes.commentId,
            count: sql<number>`COUNT(*)`,
          })
          .from(commentVotes)
          .where(
            and(
              inArray(commentVotes.commentId, commentIds),
              eq(commentVotes.isUpvote, false),
            ),
          )
          .groupBy(commentVotes.commentId),
      ]);

      const upvotesMap = new Map<number, number>();
      const downvotesMap = new Map<number, number>();
      for (const row of upvotesResult)
        upvotesMap.set(row.commentId, Number(row.count) || 0);
      for (const row of downvotesResult)
        downvotesMap.set(row.commentId, Number(row.count) || 0);

      return result.map((comment) => {
        const upvotes = upvotesMap.get(comment.commentId) || 0;
        const downvotes = downvotesMap.get(comment.commentId) || 0;
        return {
          ...comment,
          user: comment.user?.name ? { name: comment.user.name } : undefined,
          upvotes,
          downvotes,
          votes: upvotes - downvotes,
        };
      });
    });
  } catch (error) {
    console.error("Error fetching comments:", error);
    return [];
  }
}

// Update a comment
export async function updateSuggestionComment(formData: FormData) {
  const user = await getCurrentUser();
  if (!user?.id) {
    return { error: "You must be logged in to update a comment" };
  }

  const rawData = {
    commentId: formData.get("commentId") as string,
    content: formData.get("content") as string,
  };

  const validationResult = updateSuggestionCommentSchema.safeParse(rawData);
  if (!validationResult.success) {
    return {
      error: validationResult.error.issues[0]?.message || "Invalid data",
    };
  }

  const { commentId, content } = validationResult.data;

  try {
    const updated = await withRlsDb({ userId: user.id }, (tx) =>
      tx
        .update(comments)
        .set({
          content,
          updatedAt: new Date(),
        })
        .where(
          and(eq(comments.commentId, commentId), eq(comments.authId, user.id)),
        )
        .returning({ postId: comments.postId }),
    );

    if (updated.length === 0) {
      return {
        error: "Comment not found or you do not have permission to edit it",
      };
    }

    revalidatePath(`/account/suggest/${updated[0].postId}`);
    return { success: true };
  } catch (error) {
    console.error("Error updating comment:", error);
    return { error: "Failed to update comment" };
  }
}

// Delete a comment
export async function deleteSuggestionComment(formData: FormData) {
  const user = await getCurrentUser();
  if (!user?.id) {
    return { error: "You must be logged in to delete a comment" };
  }

  const rawData = {
    commentId: formData.get("commentId") as string,
  };

  const validationResult = deleteSuggestionCommentSchema.safeParse(rawData);
  if (!validationResult.success) {
    return {
      error: validationResult.error.issues[0]?.message || "Invalid data",
    };
  }

  const { commentId } = validationResult.data;

  try {
    const deleted = await withRlsDb({ userId: user.id }, (tx) =>
      tx
        .delete(comments)
        .where(
          and(eq(comments.commentId, commentId), eq(comments.authId, user.id)),
        )
        .returning({ postId: comments.postId }),
    );

    if (deleted.length === 0) {
      return {
        error: "Comment not found or you do not have permission to delete it",
      };
    }

    revalidatePath(`/account/suggest/${deleted[0].postId}`);
    return { success: true };
  } catch (error) {
    console.error("Error deleting comment:", error);
    return { error: "Failed to delete comment" };
  }
}

// Vote on a comment
export async function voteSuggestionComment(formData: FormData) {
  const user = await getCurrentUser();
  if (!user?.id) {
    return { error: "You must be logged in to vote" };
  }

  const rawData = {
    commentId: formData.get("commentId") as string,
    isUpvote: formData.get("isUpvote") === "true",
  };

  const validationResult = voteSuggestionCommentSchema.safeParse(rawData);
  if (!validationResult.success) {
    return {
      error: validationResult.error.issues[0]?.message || "Invalid data",
    };
  }

  const { commentId, isUpvote } = validationResult.data;

  try {
    const result = await withRlsDb({ userId: user.id }, async (tx) => {
      await ensureAppUserInTx(tx, user);

      const comment = await tx
        .select({ postId: comments.postId })
        .from(comments)
        .where(eq(comments.commentId, commentId));

      if (comment.length === 0) {
        return { error: "Comment not found" as const, postId: null };
      }

      const existingVote = await tx
        .select({ voteId: commentVotes.voteId })
        .from(commentVotes)
        .where(
          and(
            eq(commentVotes.authId, user.id),
            eq(commentVotes.commentId, commentId),
          ),
        );

      if (existingVote.length > 0) {
        await tx
          .update(commentVotes)
          .set({ isUpvote })
          .where(
            and(
              eq(commentVotes.authId, user.id),
              eq(commentVotes.commentId, commentId),
            ),
          );
      } else {
        await tx
          .insert(commentVotes)
          .values({ authId: user.id, commentId, isUpvote });
      }

      return { error: null, postId: comment[0].postId };
    });

    if (result.error) {
      return { error: result.error };
    }

    revalidatePath(`/account/suggest/${result.postId}`);
    return { success: true };
  } catch (error) {
    console.error("Error voting on comment:", error);
    return { error: "Failed to vote on comment" };
  }
}
