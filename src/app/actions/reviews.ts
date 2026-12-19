"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { withRlsDb } from "@/drizzle/db";
import { reviews } from "@/drizzle/schema";
import { ensureAppUserInTx, getCurrentUser } from "@/lib/auth/session";

type ReviewFormResponse = {
  success: boolean;
  message: string;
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
    const rating = Number.parseInt(formData.get("rating") as string, 10);
    const content = formData.get("content") as string;

    if (!Number.isInteger(universityId) || universityId <= 0) {
      return {
        success: false,
        message: "",
        error: "Invalid university selected",
      };
    }

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return { success: false, message: "", error: "Please select a rating" };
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
        rating,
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
