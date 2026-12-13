import "server-only";

import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { type RlsTransaction, withRlsDb } from "@/drizzle/db";
import { users } from "@/drizzle/schema";
import { auth } from "@/lib/auth/server";
import type { AppUser } from "@/lib/auth/types";

export const getCurrentUser = cache(async (): Promise<AppUser | null> => {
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
});

/**
 * DAL session check for protected Server Components. Re-verifies auth on the
 * server independently of Proxy checks.
 */
export const verifySession = cache(async (): Promise<AppUser> => {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/auth/sign-in");
  }
  return user;
});

/**
 * DAL session check for Server Actions and Route Handlers. Throws Unauthorized
 * rather than redirecting when no valid session exists.
 */
export async function requireAuthUser(): Promise<AppUser> {
  const user = await getCurrentUser();
  if (!user?.id) {
    throw new Error("Unauthorized");
  }
  return user;
}

/**
 * Ensures the authenticated Neon Auth user exists in `public.users` inside the
 * active RLS-scoped transaction so foreign keys on writes never fail.
 */
export async function ensureAppUserInTx(
  tx: RlsTransaction,
  user: AppUser,
): Promise<void> {
  const displayName =
    user.name?.trim() || user.email?.split("@")[0] || "Student";
  const email = user.email?.trim() || `${user.id}@users.loop.local`;

  const existingByAuthId = await tx.query.users.findFirst({
    where: (u, { eq: equals }) => equals(u.authId, user.id),
    columns: { id: true, name: true, emailId: true },
  });

  if (existingByAuthId) {
    if (
      existingByAuthId.name !== displayName ||
      existingByAuthId.emailId !== email
    ) {
      await tx
        .update(users)
        .set({ name: displayName, emailId: email })
        .where(eq(users.id, existingByAuthId.id));
    }
    return;
  }

  await tx
    .insert(users)
    .values({
      authId: user.id,
      name: displayName,
      emailId: email,
    })
    .onConflictDoNothing();
}

export async function ensureAppUser(user: AppUser): Promise<void> {
  await withRlsDb({ userId: user.id }, (tx) => ensureAppUserInTx(tx, user));
}

/**
 * Maps string user IDs to a deterministic positive 31-bit integer for legacy
 * integer `auth_Id` columns (`uni-comments`, `uni-replies`, `uni-votes`).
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
