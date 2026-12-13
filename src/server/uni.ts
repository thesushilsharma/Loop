import "server-only";

import { eq } from "drizzle-orm";
import { withRlsDb } from "@/drizzle/db";
import { universities } from "@/drizzle/schema";
import { requireAuthUser } from "@/lib/auth/session";

export async function getAllUniversities() {
  const user = await requireAuthUser();

  return withRlsDb({ userId: user.id }, (tx) => tx.select().from(universities));
}

export async function getUniversityById(university_id: number) {
  const user = await requireAuthUser();

  if (!Number.isInteger(university_id) || university_id <= 0) {
    return null;
  }

  const result = await withRlsDb({ userId: user.id }, (tx) =>
    tx
      .select()
      .from(universities)
      .where(eq(universities.universityId, university_id)),
  );

  return result[0] ?? null;
}
