import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { db } from "@/drizzle/db";
import { users } from "@/drizzle/schema";
import { auth } from "@/lib/auth/server";
import type { AppUser } from "@/lib/auth/types";

export async function getCurrentUser(): Promise<AppUser | null> {
  // Resolve request cookies first so signed-out visitors skip an unnecessary upstream auth call.
  const cookieStore = await cookies();
  const hasNeonAuthCookie = cookieStore
    .getAll()
    .some((cookie) => cookie.name.includes("neon-auth"));
  if (!hasNeonAuthCookie) {
    return null;
  }

  const { data: session } = await auth.getSession();
  const user = session?.user;
  if (!user?.id) return null;

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    image: user.image,
  };
}

/**
 * Ensures the authenticated Neon Auth user exists in `public.users` so foreign
 * keys on reviews, posts, comments, and votes resolve without constraint errors.
 */
export async function ensureAppUser(user: AppUser): Promise<void> {
  const displayName =
    user.name?.trim() || user.email?.split("@")[0] || "Student";
  const email = user.email?.trim() || `${user.id}@users.loop.local`;

  const existingByAuthId = await db.query.users.findFirst({
    where: (u, { eq: equals }) => equals(u.authId, user.id),
    columns: { id: true, name: true, emailId: true },
  });

  if (existingByAuthId) {
    if (
      existingByAuthId.name !== displayName ||
      existingByAuthId.emailId !== email
    ) {
      await db
        .update(users)
        .set({ name: displayName, emailId: email })
        .where(eq(users.id, existingByAuthId.id));
    }
    return;
  }

  const existingByEmail = await db.query.users.findFirst({
    where: (u, { eq: equals }) => equals(u.emailId, email),
    columns: { id: true },
  });

  if (existingByEmail) {
    await db
      .update(users)
      .set({ authId: user.id, name: displayName })
      .where(eq(users.id, existingByEmail.id));
    return;
  }

  await db
    .insert(users)
    .values({
      authId: user.id,
      name: displayName,
      emailId: email,
    })
    .onConflictDoNothing();
}

/**
 * Maps string user IDs to a deterministic positive 31-bit integer for legacy
 * integer `auth_Id` columns (`uni-comments`, `uni-votes`).
 */
export function getLegacyNumericAuthId(authId: string): number {
  let hash = 2166136261;
  for (let i = 0; i < authId.length; i++) {
    hash ^= authId.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const positive = hash & 0x7fffffff;
  return positive === 0 ? 1 : positive;
}
