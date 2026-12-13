import "server-only";

import { eq } from "drizzle-orm";
import { withRlsDb } from "@/drizzle/db";
import { uniReplies } from "@/drizzle/schema";
import { getLegacyNumericAuthId, requireAuthUser } from "@/lib/auth/session";

export async function getUniReplies(university_commentId: number) {
  const user = await requireAuthUser();

  return withRlsDb(
    { userId: user.id, numericUserId: getLegacyNumericAuthId(user.id) },
    (tx) =>
      tx
        .select()
        .from(uniReplies)
        .where(eq(uniReplies.commentId, university_commentId)),
  );
}
