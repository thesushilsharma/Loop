"use server";

import { revalidatePath } from "next/cache";
import { withRlsDb } from "@/drizzle/db";
import { uniComments, uniVotes } from "@/drizzle/schema";
import { getCurrentUser, getLegacyNumericAuthId } from "@/lib/auth/session";

type FormActionResponse = {
  success?: boolean;
  message?: string;
  error?: string;
};

export async function postComment(
  _prevState: FormActionResponse,
  formData: FormData,
): Promise<FormActionResponse> {
  try {
    const user = await getCurrentUser();
    if (!user?.id) {
      return { error: "You must be signed in to post a comment" };
    }

    const universityId = Number.parseInt(
      formData.get("universityId") as string,
      10,
    );
    const content = formData.get("content") as string;
    const authId = getLegacyNumericAuthId(user.id);

    if (!Number.isInteger(universityId) || universityId <= 0) {
      return { error: "Invalid university selected" };
    }

    if (!content || content.trim() === "") {
      return { error: "Comment cannot be empty" };
    }

    await withRlsDb({ userId: user.id, numericUserId: authId }, (tx) =>
      tx.insert(uniComments).values({
        universityId,
        authId,
        content: content.trim(),
      }),
    );

    revalidatePath(`/account/uni/${universityId}`);
    return { success: true, message: "Comment added successfully" };
  } catch (error) {
    console.error("Error posting comment:", error);
    return { error: "Failed to post comment" };
  }
}

export async function postVoteComment(
  _prevState: FormActionResponse,
  formData: FormData,
): Promise<FormActionResponse> {
  try {
    const user = await getCurrentUser();
    if (!user?.id) {
      return { error: "You must be signed in to vote on comments" };
    }

    const commentId = Number.parseInt(formData.get("commentId") as string, 10);
    const isUpvote = formData.get("isUpvote") === "true";
    const authId = getLegacyNumericAuthId(user.id);

    if (!Number.isInteger(commentId) || commentId <= 0) {
      return { error: "Invalid comment" };
    }

    const result = await withRlsDb(
      { userId: user.id, numericUserId: authId },
      async (tx) => {
        const existingVote = await tx.query.uniVotes.findFirst({
          where: (votes, { eq, and }) =>
            and(eq(votes.commentId, commentId), eq(votes.authId, authId)),
        });

        if (existingVote) {
          return {
            error: "You have already voted on this comment." as const,
            universityId: null,
          };
        }

        await tx.insert(uniVotes).values({
          commentId,
          authId,
          isUpvote,
        });

        const comment = await tx.query.uniComments.findFirst({
          where: (comments, { eq }) => eq(comments.commentId, commentId),
          columns: { universityId: true },
        });

        return {
          error: null,
          universityId: comment?.universityId ?? null,
        };
      },
    );

    if (result.error) {
      return { error: result.error };
    }

    if (result.universityId) {
      revalidatePath(`/account/uni/${result.universityId}`);
    }
    return { success: true, message: "Vote recorded successfully" };
  } catch (error) {
    console.error("Error recording vote:", error);
    return { error: "Failed to record vote" };
  }
}
