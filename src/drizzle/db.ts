import "server-only";

import { Pool } from "@neondatabase/serverless";
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/neon-serverless";
import env from "../../envSchema";
import * as schema from "./schema";

const globalForDb = globalThis as unknown as {
  neonPool?: Pool;
};

const neonPool =
  globalForDb.neonPool ??
  new Pool({
    connectionString: env.NEON_POSTGRES_DATABASE_URL,
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.neonPool = neonPool;
}

const rlsDb = drizzle({ client: neonPool, schema });

export type RlsTransaction = Parameters<
  Parameters<typeof rlsDb.transaction>[0]
>[0];

/**
 * Executes database work inside a Postgres transaction scoped to the non-owner
 * `loop_app` role (`NOBYPASSRLS`) with `app.current_user_id` set via `SET LOCAL`,
 * guaranteeing Row-Level Security policies are enforced on every query.
 */
export async function withRlsDb<T>(
  context: { userId: string; numericUserId?: number },
  fn: (tx: RlsTransaction) => Promise<T>,
): Promise<T> {
  const userId = context.userId?.trim();
  if (!userId) {
    throw new Error("Unauthorized: missing user context");
  }

  return rlsDb.transaction(async (tx) => {
    await tx.execute(sql`SET LOCAL ROLE loop_app`);
    await tx.execute(
      sql`SELECT set_config('app.current_user_id', ${userId}, true)`,
    );
    if (context.numericUserId !== undefined) {
      await tx.execute(
        sql`SELECT set_config('app.current_numeric_user_id', ${String(context.numericUserId)}, true)`,
      );
    }
    return fn(tx);
  });
}

/**
 * Executes a read-only transaction as `loop_app` (`NOBYPASSRLS`) without user
 * identity context. Because RLS blocks direct SELECTs when `app.current_user_id`
 * is unset, this can only read explicitly granted non-PII catalog functions.
 */
export async function withPublicCatalogDb<T>(
  fn: (tx: RlsTransaction) => Promise<T>,
): Promise<T> {
  return rlsDb.transaction(async (tx) => {
    await tx.execute(sql`SET TRANSACTION READ ONLY`);
    await tx.execute(sql`SET LOCAL ROLE loop_app`);
    return fn(tx);
  });
}
