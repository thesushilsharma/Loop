CREATE TABLE IF NOT EXISTS "bookmarks" (
  "bookmark_id" serial PRIMARY KEY NOT NULL,
  "auth_Id" text NOT NULL REFERENCES "public"."users"("auth_Id") ON DELETE CASCADE,
  "university_id" integer NOT NULL REFERENCES "public"."universities"("university_id") ON DELETE CASCADE,
  "created_at" timestamp DEFAULT now() NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS "user_university_bookmark_idx"
  ON "bookmarks" USING btree ("auth_Id", "university_id");

GRANT SELECT, INSERT, DELETE ON TABLE "public"."bookmarks" TO loop_app;
GRANT USAGE, SELECT ON SEQUENCE "public"."bookmarks_bookmark_id_seq" TO loop_app;

ALTER TABLE "public"."bookmarks" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."bookmarks" FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "bookmarks_select_own" ON "public"."bookmarks";
DROP POLICY IF EXISTS "bookmarks_insert_own" ON "public"."bookmarks";
DROP POLICY IF EXISTS "bookmarks_delete_own" ON "public"."bookmarks";

CREATE POLICY "bookmarks_select_own"
  ON "public"."bookmarks"
  FOR SELECT TO loop_app
  USING ("auth_Id" = NULLIF(current_setting('app.current_user_id', true), ''));

CREATE POLICY "bookmarks_insert_own"
  ON "public"."bookmarks"
  FOR INSERT TO loop_app
  WITH CHECK ("auth_Id" = NULLIF(current_setting('app.current_user_id', true), ''));

CREATE POLICY "bookmarks_delete_own"
  ON "public"."bookmarks"
  FOR DELETE TO loop_app
  USING ("auth_Id" = NULLIF(current_setting('app.current_user_id', true), ''));
