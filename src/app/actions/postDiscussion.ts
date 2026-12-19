"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { withRlsDb } from "@/drizzle/db";
import { comments, commentVotes, posts, postVotes } from "@/drizzle/schema";
import { ensureAppUserInTx, getCurrentUser } from "@/lib/auth/session";
import { parseCampusTopic } from "@/lib/campus-topics";

type PostFormResult = {
  success: boolean;
  message: string;
};

type ToggleDiscussionVoteResult = {
  success: boolean;
  voted?: boolean;
  error?: string;
};

type DiscussionActionResult = {
  success: boolean;
  error?: string;
};

const MAX_REPLY_LENGTH = 1000;

export async function postDiscussion(
  _prevState: PostFormResult | undefined,
  formData: FormData,
): Promise<PostFormResult> {
  const user = await getCurrentUser();
  if (!user?.id) {
    return {
      success: false,
      message: "You must be signed in to post a discussion.",
    };
  }

  const title = formData.get("title") as string;
  const content = formData.get("content") as string;
  const topic = parseCampusTopic(formData.get("topic") as string | null);
  const universityId = Number.parseInt(
    formData.get("universityId") as string,
    10,
  );

  if (!Number.isInteger(universityId) || universityId <= 0) {
    return {
      success: false,
      message: "Invalid university selected.",
    };
  }

  const trimmedTitle = title?.trim();
  const trimmedContent = content?.trim();

  if (!trimmedTitle || !trimmedContent) {
    return {
      success: false,
      message: "Both title and content are required.",
    };
  }

  if (trimmedTitle.length > 200) {
    return {
      success: false,
      message: "Title must be 200 characters or less.",
    };
  }

  if (trimmedContent.length > 2000) {
    return {
      success: false,
      message: "Content must be 2000 characters or less.",
    };
  }

  try {
    await withRlsDb({ userId: user.id }, async (tx) => {
      await ensureAppUserInTx(tx, user);
      await tx.insert(posts).values({
        universityId,
        authId: user.id,
        title: trimmedTitle,
        topic,
        content: trimmedContent,
      });
    });

    revalidatePath(`/account/uni/${universityId}`);
    return {
      success: true,
      message: "Discussion posted successfully.",
    };
  } catch (err) {
    console.error("Failed to post discussion", err);
    return {
      success: false,
      message: "Something went wrong. Please try again.",
    };
  }
}

export async function toggleDiscussionVote(
  postId: number,
): Promise<ToggleDiscussionVoteResult> {
  const user = await getCurrentUser();
  if (!user?.id) {
    return {
      success: false,
      error: "You must be signed in to vote on discussions.",
    };
  }

  if (!Number.isInteger(postId) || postId <= 0) {
    return { success: false, error: "Invalid discussion." };
  }

  try {
    const result = await withRlsDb({ userId: user.id }, async (tx) => {
      await ensureAppUserInTx(tx, user);

      const post = await tx
        .select({ universityId: posts.universityId })
        .from(posts)
        .where(eq(posts.postId, postId));

      if (post.length === 0) {
        return { error: "Discussion not found." as const };
      }

      const existing = await tx
        .select({ voteId: postVotes.voteId, isUpvote: postVotes.isUpvote })
        .from(postVotes)
        .where(
          and(eq(postVotes.postId, postId), eq(postVotes.authId, user.id)),
        );

      let voted: boolean;
      if (existing.length > 0 && existing[0].isUpvote) {
        await tx
          .delete(postVotes)
          .where(
            and(eq(postVotes.postId, postId), eq(postVotes.authId, user.id)),
          );
        voted = false;
      } else if (existing.length > 0) {
        await tx
          .update(postVotes)
          .set({ isUpvote: true })
          .where(
            and(eq(postVotes.postId, postId), eq(postVotes.authId, user.id)),
          );
        voted = true;
      } else {
        await tx.insert(postVotes).values({
          postId,
          authId: user.id,
          isUpvote: true,
        });
        voted = true;
      }

      return {
        error: null,
        voted,
        universityId: post[0].universityId,
      };
    });

    if (result.error) {
      return { success: false, error: result.error };
    }

    revalidatePath(`/account/uni/${result.universityId}`);
    revalidatePath("/account/suggest");
    return { success: true, voted: result.voted };
  } catch (err) {
    console.error("Failed to toggle discussion vote", err);
    return { success: false, error: "Failed to update vote." };
  }
}

export async function deleteDiscussion(
  postId: number,
): Promise<DiscussionActionResult> {
  const user = await getCurrentUser();
  if (!user?.id) {
    return {
      success: false,
      error: "You must be signed in to delete a discussion.",
    };
  }

  if (!Number.isInteger(postId) || postId <= 0) {
    return { success: false, error: "Invalid discussion." };
  }

  try {
    const deleted = await withRlsDb({ userId: user.id }, (tx) =>
      tx
        .delete(posts)
        .where(and(eq(posts.postId, postId), eq(posts.authId, user.id)))
        .returning({ universityId: posts.universityId }),
    );

    if (deleted.length === 0) {
      return {
        success: false,
        error:
          "Discussion not found or you do not have permission to delete it.",
      };
    }

    revalidatePath(`/account/uni/${deleted[0].universityId}`);
    revalidatePath("/account/suggest");
    return { success: true };
  } catch (err) {
    console.error("Failed to delete discussion", err);
    return { success: false, error: "Failed to delete discussion." };
  }
}

export async function replyToDiscussion(
  postId: number,
  content: string,
  parentCommentId?: number | null,
): Promise<DiscussionActionResult> {
  const user = await getCurrentUser();
  if (!user?.id) {
    return {
      success: false,
      error: "You must be signed in to reply to a discussion.",
    };
  }

  if (!Number.isInteger(postId) || postId <= 0) {
    return { success: false, error: "Invalid discussion." };
  }

  const parsedParentId =
    parentCommentId === undefined || parentCommentId === null
      ? null
      : Number(parentCommentId);
  if (
    parsedParentId !== null &&
    (!Number.isInteger(parsedParentId) || parsedParentId <= 0)
  ) {
    return { success: false, error: "Invalid parent comment." };
  }

  const trimmed = content?.trim();
  if (!trimmed) {
    return { success: false, error: "Reply cannot be empty." };
  }
  if (trimmed.length > MAX_REPLY_LENGTH) {
    return {
      success: false,
      error: `Reply must be ${MAX_REPLY_LENGTH} characters or less.`,
    };
  }

  try {
    const result = await withRlsDb({ userId: user.id }, async (tx) => {
      await ensureAppUserInTx(tx, user);

      const post = await tx
        .select({ universityId: posts.universityId })
        .from(posts)
        .where(eq(posts.postId, postId));

      if (post.length === 0) {
        return { error: "Discussion not found." as const };
      }

      if (parsedParentId !== null) {
        const parentComment = await tx
          .select({ commentId: comments.commentId })
          .from(comments)
          .where(
            and(
              eq(comments.commentId, parsedParentId),
              eq(comments.postId, postId),
            ),
          );

        if (parentComment.length === 0) {
          return { error: "Parent reply not found in this thread." as const };
        }
      }

      await tx.insert(comments).values({
        postId,
        parentCommentId: parsedParentId,
        authId: user.id,
        content: trimmed,
      });

      return { error: null, universityId: post[0].universityId };
    });

    if (result.error) {
      return { success: false, error: result.error };
    }

    revalidatePath(`/account/uni/${result.universityId}`);
    revalidatePath(`/account/suggest/${postId}`);
    return { success: true };
  } catch (err) {
    console.error("Failed to reply to discussion", err);
    return { success: false, error: "Failed to post reply." };
  }
}

export async function toggleReplyVote(
  commentId: number,
): Promise<ToggleDiscussionVoteResult> {
  const user = await getCurrentUser();
  if (!user?.id) {
    return {
      success: false,
      error: "You must be signed in to vote on replies.",
    };
  }

  if (!Number.isInteger(commentId) || commentId <= 0) {
    return { success: false, error: "Invalid reply." };
  }

  try {
    const result = await withRlsDb({ userId: user.id }, async (tx) => {
      await ensureAppUserInTx(tx, user);

      const commentRow = await tx
        .select({ postId: comments.postId })
        .from(comments)
        .where(eq(comments.commentId, commentId));

      if (commentRow.length === 0) {
        return { error: "Reply not found." as const };
      }

      const postId = commentRow[0].postId;
      const existing = await tx
        .select({
          voteId: commentVotes.voteId,
          isUpvote: commentVotes.isUpvote,
        })
        .from(commentVotes)
        .where(
          and(
            eq(commentVotes.commentId, commentId),
            eq(commentVotes.authId, user.id),
          ),
        );

      let voted: boolean;
      if (existing.length > 0 && existing[0].isUpvote) {
        await tx
          .delete(commentVotes)
          .where(
            and(
              eq(commentVotes.commentId, commentId),
              eq(commentVotes.authId, user.id),
            ),
          );
        voted = false;
      } else if (existing.length > 0) {
        await tx
          .update(commentVotes)
          .set({ isUpvote: true })
          .where(
            and(
              eq(commentVotes.commentId, commentId),
              eq(commentVotes.authId, user.id),
            ),
          );
        voted = true;
      } else {
        await tx.insert(commentVotes).values({
          commentId,
          authId: user.id,
          isUpvote: true,
        });
        voted = true;
      }

      const post = await tx
        .select({ universityId: posts.universityId })
        .from(posts)
        .where(eq(posts.postId, postId));

      return {
        error: null,
        voted,
        postId,
        universityId: post[0]?.universityId ?? null,
      };
    });

    if (result.error) {
      return { success: false, error: result.error };
    }

    if (result.universityId) {
      revalidatePath(`/account/uni/${result.universityId}`);
    }
    revalidatePath(`/account/suggest/${result.postId}`);
    return { success: true, voted: result.voted };
  } catch (err) {
    console.error("Failed to toggle reply vote", err);
    return { success: false, error: "Failed to update reply vote." };
  }
}

export async function deleteDiscussionReply(
  commentId: number,
): Promise<DiscussionActionResult> {
  const user = await getCurrentUser();
  if (!user?.id) {
    return {
      success: false,
      error: "You must be signed in to delete a reply.",
    };
  }

  if (!Number.isInteger(commentId) || commentId <= 0) {
    return { success: false, error: "Invalid reply." };
  }

  try {
    const result = await withRlsDb({ userId: user.id }, async (tx) => {
      const deleted = await tx
        .delete(comments)
        .where(
          and(eq(comments.commentId, commentId), eq(comments.authId, user.id)),
        )
        .returning({ postId: comments.postId });

      if (deleted.length === 0) {
        return {
          error:
            "Reply not found or you do not have permission to delete it." as const,
        };
      }

      const post = await tx
        .select({ universityId: posts.universityId })
        .from(posts)
        .where(eq(posts.postId, deleted[0].postId));

      return {
        error: null,
        postId: deleted[0].postId,
        universityId: post[0]?.universityId ?? null,
      };
    });

    if (result.error) {
      return { success: false, error: result.error };
    }

    if (result.universityId) {
      revalidatePath(`/account/uni/${result.universityId}`);
    }
    revalidatePath(`/account/suggest/${result.postId}`);
    return { success: true };
  } catch (err) {
    console.error("Failed to delete discussion reply", err);
    return { success: false, error: "Failed to delete reply." };
  }
}
