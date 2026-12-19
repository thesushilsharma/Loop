"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath, revalidateTag } from "next/cache";
import { withRlsDb } from "@/drizzle/db";
import { reviews, reviewVotes } from "@/drizzle/schema";
import { ensureAppUserInTx, getCurrentUser } from "@/lib/auth/session";
import { parseCampusTopic } from "@/lib/campus-topics";
import { parseSentimentTierId } from "@/lib/sentiment-tiers";

type ReviewFormResponse = {
  success: boolean;
  message: string;
  error?: string;
};

type ToggleHelpfulResponse = {
  success: boolean;
  voted?: boolean;
  error?: string;
};

type DeleteReviewResponse = {
  success: boolean;
  error?: string;
};

export async function submitReview(
  _prevState: ReviewFormResponse,
  formData: FormData,
): Promise<ReviewFormResponse> {
  try {
    const user = await getCurrentUser();
    if (!user?.id) {
      return {
        success: false,
        message: "",
        error: "You must be signed in to submit a review",
      };
    }

    const universityId = Number.parseInt(
      formData.get("universityId") as string,
      10,
    );
    const verdict = parseSentimentTierId(
      formData.get("verdict") as string | null,
    );
    const topic = parseCampusTopic(formData.get("topic") as string | null);
    const content = formData.get("content") as string;

    if (!Number.isInteger(universityId) || universityId <= 0) {
      return {
        success: false,
        message: "",
        error: "Invalid university selected",
      };
    }

    if (!verdict) {
      return {
        success: false,
        message: "",
        error: "Select a verdict pill before posting",
      };
    }

    if (!content || content.trim() === "") {
      return {
        success: false,
        message: "",
        error: "Review content cannot be empty",
      };
    }

    if (content.trim().length > 2000) {
      return {
        success: false,
        message: "",
        error: "Review must be 2000 characters or less",
      };
    }

    await withRlsDb({ userId: user.id }, async (tx) => {
      await ensureAppUserInTx(tx, user);
      await tx.insert(reviews).values({
        universityId,
        authId: user.id,
        verdict,
        topic,
        content: content.trim(),
      });
    });

    revalidatePath(`/account/uni/${universityId}`);
    revalidateTag("landing-universities", "max");
    return { success: true, message: "Review submitted successfully" };
  } catch (error: unknown) {
    console.error("Error submitting review:", error);
    return {
      success: false,
      message: "",
      error: `Failed to submit review: ${error instanceof Error ? error.message : "Unknown error"}`,
    };
  }
}

export async function toggleReviewHelpful(
  reviewId: number,
): Promise<ToggleHelpfulResponse> {
  try {
    const user = await getCurrentUser();
    if (!user?.id) {
      return {
        success: false,
        error: "You must be signed in to vote on reviews",
      };
    }

    if (!Number.isInteger(reviewId) || reviewId <= 0) {
      return { success: false, error: "Invalid review" };
    }

    const result = await withRlsDb({ userId: user.id }, async (tx) => {
      await ensureAppUserInTx(tx, user);

      const target = await tx
        .select({ universityId: reviews.universityId })
        .from(reviews)
        .where(eq(reviews.reviewId, reviewId));

      if (target.length === 0) {
        return { error: "Review not found" as const };
      }

      const existing = await tx
        .select({ voteId: reviewVotes.voteId })
        .from(reviewVotes)
        .where(
          and(
            eq(reviewVotes.reviewId, reviewId),
            eq(reviewVotes.authId, user.id),
          ),
        );

      let voted: boolean;
      if (existing.length > 0) {
        await tx
          .delete(reviewVotes)
          .where(
            and(
              eq(reviewVotes.reviewId, reviewId),
              eq(reviewVotes.authId, user.id),
            ),
          );
        voted = false;
      } else {
        await tx.insert(reviewVotes).values({
          reviewId,
          authId: user.id,
        });
        voted = true;
      }

      return {
        error: null,
        voted,
        universityId: target[0].universityId,
      };
    });

    if (result.error) {
      return { success: false, error: result.error };
    }

    revalidatePath(`/account/uni/${result.universityId}`);
    return { success: true, voted: result.voted };
  } catch (error: unknown) {
    console.error("Error toggling review vote:", error);
    return {
      success: false,
      error: "Failed to update helpful vote",
    };
  }
}

export async function deleteReview(
  reviewId: number,
): Promise<DeleteReviewResponse> {
  try {
    const user = await getCurrentUser();
    if (!user?.id) {
      return {
        success: false,
        error: "You must be signed in to delete a review",
      };
    }

    if (!Number.isInteger(reviewId) || reviewId <= 0) {
      return { success: false, error: "Invalid review" };
    }

    const deleted = await withRlsDb({ userId: user.id }, (tx) =>
      tx
        .delete(reviews)
        .where(and(eq(reviews.reviewId, reviewId), eq(reviews.authId, user.id)))
        .returning({ universityId: reviews.universityId }),
    );

    if (deleted.length === 0) {
      return {
        success: false,
        error: "Review not found or you do not have permission to delete it",
      };
    }

    revalidatePath(`/account/uni/${deleted[0].universityId}`);
    revalidateTag("landing-universities", "max");
    return { success: true };
  } catch (error: unknown) {
    console.error("Error deleting review:", error);
    return {
      success: false,
      error: "Failed to delete review",
    };
  }
}
