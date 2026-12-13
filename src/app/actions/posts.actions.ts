"use server";

import { eq } from "drizzle-orm";
import { withRlsDb } from "@/drizzle/db";
import { posts, users } from "@/drizzle/schema";
import { requireAuthUser } from "@/lib/auth/session";

export async function getPosts(universityId: string) {
  const user = await requireAuthUser();
  const parsedUniversityId = Number.parseInt(universityId, 10);
  if (!Number.isInteger(parsedUniversityId) || parsedUniversityId <= 0) {
    return [];
  }

  try {
    const rows = await withRlsDb({ userId: user.id }, (tx) =>
      tx
        .select({
          id: posts.postId,
          title: posts.title,
          content: posts.content,
          created_at: posts.createdAt,
          updated_at: posts.updatedAt,
          isUpVote: posts.isUpVote,
          authorName: users.name,
        })
        .from(posts)
        .leftJoin(users, eq(posts.authId, users.authId))
        .where(eq(posts.universityId, parsedUniversityId)),
    );

    return rows.map(({ authorName, isUpVote, ...post }) => ({
      ...post,
      vote_count: isUpVote ? 1 : 0,
      users: {
        email: authorName?.trim() || "anonymous",
      },
    }));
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
