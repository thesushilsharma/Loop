"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { withRlsDb } from "@/drizzle/db";
import { bookmarks, universities } from "@/drizzle/schema";
import { ensureAppUserInTx, getCurrentUser } from "@/lib/auth/session";

type BookmarkToggleResult = {
  success: boolean;
  bookmarked?: boolean;
  error?: string;
};

export async function toggleUniversityBookmark(
  universityId: number,
): Promise<BookmarkToggleResult> {
  const user = await getCurrentUser();
  if (!user?.id) {
    return {
      success: false,
      error: "You must be signed in to save universities.",
    };
  }

  if (!Number.isInteger(universityId) || universityId <= 0) {
    return { success: false, error: "Invalid university selected." };
  }

  try {
    const result = await withRlsDb({ userId: user.id }, async (tx) => {
      await ensureAppUserInTx(tx, user);

      const uni = await tx
        .select({ universityId: universities.universityId })
        .from(universities)
        .where(eq(universities.universityId, universityId));

      if (uni.length === 0) {
        return { error: "University not found." as const };
      }

      const existing = await tx
        .select({ bookmarkId: bookmarks.bookmarkId })
        .from(bookmarks)
        .where(
          and(
            eq(bookmarks.authId, user.id),
            eq(bookmarks.universityId, universityId),
          ),
        );

      let bookmarked: boolean;
      if (existing.length > 0) {
        await tx
          .delete(bookmarks)
          .where(
            and(
              eq(bookmarks.authId, user.id),
              eq(bookmarks.universityId, universityId),
            ),
          );
        bookmarked = false;
      } else {
        await tx.insert(bookmarks).values({
          authId: user.id,
          universityId,
        });
        bookmarked = true;
      }

      return { error: null, bookmarked };
    });

    if (result.error) {
      return { success: false, error: result.error };
    }

    revalidatePath("/account/uni");
    revalidatePath(`/account/uni/${universityId}`);
    revalidatePath("/account/dashboard");
    return { success: true, bookmarked: result.bookmarked };
  } catch (err) {
    console.error("Failed to toggle university bookmark", err);
    return { success: false, error: "Failed to update saved campus." };
  }
}
