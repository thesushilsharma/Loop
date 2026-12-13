"use server";

import { revalidatePath } from "next/cache";
import { withRlsDb } from "@/drizzle/db";
import { posts } from "@/drizzle/schema";
import { ensureAppUserInTx, getCurrentUser } from "@/lib/auth/session";

type PostFormResult = {
  success: boolean;
  message: string;
};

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
