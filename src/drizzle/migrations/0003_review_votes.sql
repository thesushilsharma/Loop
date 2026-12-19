CREATE TABLE IF NOT EXISTS "review_votes" (
  "vote_id" serial PRIMARY KEY NOT NULL,
  "auth_Id" text NOT NULL REFERENCES "public"."users"("auth_Id") ON DELETE CASCADE,
  "review_id" integer NOT NULL REFERENCES "public"."reviews"("review_id") ON DELETE CASCADE,
  "created_at" timestamp DEFAULT now() NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS "review_vote_unique_idx"
  ON "review_votes" USING btree ("review_id", "auth_Id");

GRANT SELECT, INSERT, DELETE ON TABLE "public"."review_votes" TO loop_app;
GRANT USAGE, SELECT ON SEQUENCE "public"."review_votes_vote_id_seq" TO loop_app;

ALTER TABLE "public"."review_votes" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."review_votes" FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "review_votes_select_authenticated" ON "public"."review_votes";
DROP POLICY IF EXISTS "review_votes_insert_own" ON "public"."review_votes";
DROP POLICY IF EXISTS "review_votes_delete_own" ON "public"."review_votes";

CREATE POLICY "review_votes_select_authenticated"
  ON "public"."review_votes"
  FOR SELECT TO loop_app
  USING (NULLIF(current_setting('app.current_user_id', true), '') IS NOT NULL);

CREATE POLICY "review_votes_insert_own"
  ON "public"."review_votes"
  FOR INSERT TO loop_app
  WITH CHECK ("auth_Id" = NULLIF(current_setting('app.current_user_id', true), ''));

CREATE POLICY "review_votes_delete_own"
  ON "public"."review_votes"
  FOR DELETE TO loop_app
  USING ("auth_Id" = NULLIF(current_setting('app.current_user_id', true), ''));
