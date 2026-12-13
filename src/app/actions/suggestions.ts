"use server";

import { and, desc, eq, inArray, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { withRlsDb } from "@/drizzle/db";
import { posts, postVotes, users } from "@/drizzle/schema";
import { ensureAppUserInTx, getCurrentUser } from "@/lib/auth/session";
import {
  createSuggestionSchema,
  deleteSuggestionSchema,
  updateSuggestionSchema,
  voteSuggestionSchema,
} from "@/lib/schemas/suggestions";

// Create a new suggestion post
export async function createSuggestion(formData: FormData) {
  const user = await getCurrentUser();
  if (!user?.id) {
    return { error: "You must be logged in to create a suggestion" };
  }

  const rawData = {
    title: formData.get("title") as string,
    content: formData.get("content") as string,
    universityId: formData.get("universityId") as string,
  };

  const validationResult = createSuggestionSchema.safeParse(rawData);
  if (!validationResult.success) {
    const errorMessage =
      validationResult.error.issues[0]?.message || "Invalid data";
    return { error: errorMessage };
  }

  const { title, content, universityId } = validationResult.data;

  try {
    await withRlsDb({ userId: user.id }, async (tx) => {
      await ensureAppUserInTx(tx, user);

      await tx.insert(posts).values({
        authId: user.id,
        universityId,
        title,
        content,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    });

    revalidatePath("/account/suggest");
    return { success: true };
  } catch (error) {
    console.error("Error creating suggestion:", error);
    return { error: "Failed to create suggestion" };
  }
}

// Get all suggestion posts
export async function getSuggestions(universityId?: number) {
  const user = await getCurrentUser();
  if (!user?.id) {
    return [];
  }

  try {
    return await withRlsDb({ userId: user.id }, async (tx) => {
      const baseQuery = tx
        .select({
          postId: posts.postId,
          authId: posts.authId,
          universityId: posts.universityId,
          title: posts.title,
          content: posts.content,
          isUpVote: posts.isUpVote,
          createdAt: posts.createdAt,
          updatedAt: posts.updatedAt,
          user: {
            name: users.name,
          },
        })
        .from(posts)
        .leftJoin(users, eq(posts.authId, users.authId));

      const query = universityId
        ? baseQuery.where(eq(posts.universityId, universityId))
        : baseQuery;

      const result = await query.orderBy(desc(posts.createdAt));

      const postIds = result.map((post) => post.postId);
      if (postIds.length === 0) {
        return [];
      }

      const [upvotesResult, downvotesResult] = await Promise.all([
        tx
          .select({ postId: postVotes.postId, count: sql<number>`COUNT(*)` })
          .from(postVotes)
          .where(
            and(
              inArray(postVotes.postId, postIds),
              eq(postVotes.isUpvote, true),
            ),
          )
          .groupBy(postVotes.postId),
        tx
          .select({ postId: postVotes.postId, count: sql<number>`COUNT(*)` })
          .from(postVotes)
          .where(
            and(
              inArray(postVotes.postId, postIds),
              eq(postVotes.isUpvote, false),
            ),
          )
          .groupBy(postVotes.postId),
      ]);

      const upvotesMap = new Map<number, number>();
      const downvotesMap = new Map<number, number>();

      for (const row of upvotesResult) {
        upvotesMap.set(row.postId, Number(row.count) || 0);
      }
      for (const row of downvotesResult) {
        downvotesMap.set(row.postId, Number(row.count) || 0);
      }

      return result.map((post) => {
        const upvotes = upvotesMap.get(post.postId) || 0;
        const downvotes = downvotesMap.get(post.postId) || 0;
        return {
          ...post,
          user: post.user?.name ? { name: post.user.name } : undefined,
          upvotes,
          downvotes,
          totalVotes: upvotes - downvotes,
        };
      });
    });
  } catch (error) {
    console.error("Error fetching suggestions:", error);
    return [];
  }
}

// Get a single suggestion post by ID
export async function getSuggestionById(postId: number) {
  const user = await getCurrentUser();
  if (!user?.id) {
    return null;
  }

  try {
    return await withRlsDb({ userId: user.id }, async (tx) => {
      const result = await tx
        .select({
          postId: posts.postId,
          authId: posts.authId,
          universityId: posts.universityId,
          title: posts.title,
          content: posts.content,
          isUpVote: posts.isUpVote,
          createdAt: posts.createdAt,
          updatedAt: posts.updatedAt,
          user: {
            name: users.name,
          },
        })
        .from(posts)
        .leftJoin(users, eq(posts.authId, users.authId))
        .where(eq(posts.postId, postId));

      if (result.length === 0) {
        return null;
      }

      const [upv, dnv] = await Promise.all([
        tx
          .select({ count: sql<number>`COUNT(*)` })
          .from(postVotes)
          .where(
            and(eq(postVotes.postId, postId), eq(postVotes.isUpvote, true)),
          ),
        tx
          .select({ count: sql<number>`COUNT(*)` })
          .from(postVotes)
          .where(
            and(eq(postVotes.postId, postId), eq(postVotes.isUpvote, false)),
          ),
      ]);

      const upvotes = Number(upv[0]?.count || 0);
      const downvotes = Number(dnv[0]?.count || 0);
      const row = result[0];

      return {
        ...row,
        user: row.user?.name ? { name: row.user.name } : undefined,
        upvotes,
        downvotes,
        totalVotes: upvotes - downvotes,
      };
    });
  } catch (error) {
    console.error("Error fetching suggestion:", error);
    return null;
  }
}

// Update a suggestion post
export async function updateSuggestion(formData: FormData) {
  const user = await getCurrentUser();
  if (!user?.id) {
    return { error: "You must be logged in to update a suggestion" };
  }

  const rawData = {
    postId: formData.get("postId") as string,
    title: formData.get("title") as string,
    content: formData.get("content") as string,
    universityId: formData.get("universityId") as string,
  };

  const validationResult = updateSuggestionSchema.safeParse(rawData);
  if (!validationResult.success) {
    const errorMessage =
      validationResult.error.issues[0]?.message || "Invalid data";
    return { error: errorMessage };
  }

  const { postId, title, content, universityId } = validationResult.data;

  try {
    const updated = await withRlsDb({ userId: user.id }, async (tx) => {
      const updateData: Partial<typeof posts.$inferInsert> = {
        updatedAt: new Date(),
      };

      if (title) updateData.title = title;
      if (content) updateData.content = content;
      if (universityId) updateData.universityId = universityId;

      return tx
        .update(posts)
        .set(updateData)
        .where(and(eq(posts.postId, postId), eq(posts.authId, user.id)))
        .returning({ postId: posts.postId });
    });

    if (updated.length === 0) {
      return {
        error: "Suggestion not found or you do not have permission to edit it",
      };
    }

    revalidatePath("/account/suggest");
    revalidatePath(`/account/suggest/${postId}`);
    return { success: true };
  } catch (error) {
    console.error("Error updating suggestion:", error);
    return { error: "Failed to update suggestion" };
  }
}

// Delete a suggestion post
export async function deleteSuggestion(formData: FormData) {
  const user = await getCurrentUser();
  if (!user?.id) {
    return { error: "You must be logged in to delete a suggestion" };
  }

  const rawData = {
    postId: formData.get("postId") as string,
  };

  const validationResult = deleteSuggestionSchema.safeParse(rawData);
  if (!validationResult.success) {
    const errorMessage =
      validationResult.error.issues[0]?.message || "Invalid data";
    return { error: errorMessage };
  }

  const { postId } = validationResult.data;

  try {
    const deleted = await withRlsDb({ userId: user.id }, (tx) =>
      tx
        .delete(posts)
        .where(and(eq(posts.postId, postId), eq(posts.authId, user.id)))
        .returning({ postId: posts.postId }),
    );

    if (deleted.length === 0) {
      return {
        error:
          "Suggestion not found or you do not have permission to delete it",
      };
    }

    revalidatePath("/account/suggest");
    return { success: true };
  } catch (error) {
    console.error("Error deleting suggestion:", error);
    return { error: "Failed to delete suggestion" };
  }
}

// Vote on a suggestion post
export async function voteSuggestion(formData: FormData) {
  const user = await getCurrentUser();
  if (!user?.id) {
    return { error: "You must be logged in to vote" };
  }

  const rawData = {
    postId: formData.get("postId") as string,
    isUpvote: formData.get("isUpvote") === "true",
  };

  const validationResult = voteSuggestionSchema.safeParse(rawData);
  if (!validationResult.success) {
    const errorMessage =
      validationResult.error.issues[0]?.message || "Invalid data";
    return { error: errorMessage };
  }

  const { postId, isUpvote } = validationResult.data;

  try {
    const result = await withRlsDb({ userId: user.id }, async (tx) => {
      await ensureAppUserInTx(tx, user);

      const post = await tx
        .select({ postId: posts.postId })
        .from(posts)
        .where(eq(posts.postId, postId));

      if (post.length === 0) {
        return { error: "Suggestion not found" as const };
      }

      const existingVote = await tx
        .select({ voteId: postVotes.voteId })
        .from(postVotes)
        .where(
          and(eq(postVotes.authId, user.id), eq(postVotes.postId, postId)),
        );

      if (existingVote.length > 0) {
        await tx
          .update(postVotes)
          .set({ isUpvote })
          .where(
            and(eq(postVotes.authId, user.id), eq(postVotes.postId, postId)),
          );
      } else {
        await tx
          .insert(postVotes)
          .values({ authId: user.id, postId, isUpvote });
      }

      return { error: null };
    });

    if (result.error) {
      return { error: result.error };
    }

    revalidatePath("/account/suggest");
    revalidatePath(`/account/suggest/${postId}`);
    return { success: true };
  } catch (error) {
    console.error("Error voting on suggestion:", error);
    return { error: "Failed to vote on suggestion" };
  }
}
