CREATE ROLE loop_app NOLOGIN NOBYPASSRLS NOSUPERUSER NOCREATEDB NOCREATEROLE;
GRANT loop_app TO neondb_owner;
CREATE TABLE IF NOT EXISTS "post_votes" (
  "vote_id" serial PRIMARY KEY NOT NULL,
  "auth_Id" text NOT NULL REFERENCES "public"."users"("auth_Id") ON DELETE CASCADE,
  "post_id" integer NOT NULL REFERENCES "public"."posts"("post_id") ON DELETE CASCADE,
  "is_upvote" boolean NOT NULL,
  "created_at" timestamp DEFAULT now() NOT NULL
);
CREATE INDEX IF NOT EXISTS "post_vote_idx" ON "post_votes" USING btree ("post_id", "auth_Id");
CREATE TABLE IF NOT EXISTS "comment_votes" (
  "vote_id" serial PRIMARY KEY NOT NULL,
  "auth_Id" text NOT NULL REFERENCES "public"."users"("auth_Id") ON DELETE CASCADE,
  "comment_id" integer NOT NULL REFERENCES "public"."comments"("comment_id") ON DELETE CASCADE,
  "is_upvote" boolean NOT NULL,
  "created_at" timestamp DEFAULT now() NOT NULL
);
CREATE INDEX IF NOT EXISTS "comment_vote_idx" ON "comment_votes" USING btree ("comment_id", "auth_Id");

GRANT USAGE ON SCHEMA public TO loop_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO loop_app;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO loop_app;

ALTER TABLE "public"."universities" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."universities" FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "universities_select_authenticated" ON "public"."universities";
CREATE POLICY "universities_select_authenticated" ON "public"."universities" FOR SELECT TO loop_app USING (NULLIF(current_setting('app.current_user_id', true), '') IS NOT NULL);

ALTER TABLE "public"."users" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."users" FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "users_select_authenticated" ON "public"."users";
DROP POLICY IF EXISTS "users_insert_own" ON "public"."users";
DROP POLICY IF EXISTS "users_update_own" ON "public"."users";
DROP POLICY IF EXISTS "users_delete_own" ON "public"."users";
CREATE POLICY "users_select_authenticated" ON "public"."users" FOR SELECT TO loop_app USING (NULLIF(current_setting('app.current_user_id', true), '') IS NOT NULL);
CREATE POLICY "users_insert_own" ON "public"."users" FOR INSERT TO loop_app WITH CHECK ("auth_Id" = NULLIF(current_setting('app.current_user_id', true), ''));
CREATE POLICY "users_update_own" ON "public"."users" FOR UPDATE TO loop_app USING ("auth_Id" = NULLIF(current_setting('app.current_user_id', true), '')) WITH CHECK ("auth_Id" = NULLIF(current_setting('app.current_user_id', true), ''));
CREATE POLICY "users_delete_own" ON "public"."users" FOR DELETE TO loop_app USING ("auth_Id" = NULLIF(current_setting('app.current_user_id', true), ''));

ALTER TABLE "public"."reviews" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."reviews" FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "reviews_select_authenticated" ON "public"."reviews";
DROP POLICY IF EXISTS "reviews_insert_own" ON "public"."reviews";
DROP POLICY IF EXISTS "reviews_update_own" ON "public"."reviews";
DROP POLICY IF EXISTS "reviews_delete_own" ON "public"."reviews";
CREATE POLICY "reviews_select_authenticated" ON "public"."reviews" FOR SELECT TO loop_app USING (NULLIF(current_setting('app.current_user_id', true), '') IS NOT NULL);
CREATE POLICY "reviews_insert_own" ON "public"."reviews" FOR INSERT TO loop_app WITH CHECK ("auth_Id" = NULLIF(current_setting('app.current_user_id', true), ''));
CREATE POLICY "reviews_update_own" ON "public"."reviews" FOR UPDATE TO loop_app USING ("auth_Id" = NULLIF(current_setting('app.current_user_id', true), '')) WITH CHECK ("auth_Id" = NULLIF(current_setting('app.current_user_id', true), ''));
CREATE POLICY "reviews_delete_own" ON "public"."reviews" FOR DELETE TO loop_app USING ("auth_Id" = NULLIF(current_setting('app.current_user_id', true), ''));

ALTER TABLE "public"."posts" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."posts" FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "posts_select_authenticated" ON "public"."posts";
DROP POLICY IF EXISTS "posts_insert_own" ON "public"."posts";
DROP POLICY IF EXISTS "posts_update_own" ON "public"."posts";
DROP POLICY IF EXISTS "posts_delete_own" ON "public"."posts";
CREATE POLICY "posts_select_authenticated" ON "public"."posts" FOR SELECT TO loop_app USING (NULLIF(current_setting('app.current_user_id', true), '') IS NOT NULL);
CREATE POLICY "posts_insert_own" ON "public"."posts" FOR INSERT TO loop_app WITH CHECK ("auth_Id" = NULLIF(current_setting('app.current_user_id', true), ''));
CREATE POLICY "posts_update_own" ON "public"."posts" FOR UPDATE TO loop_app USING ("auth_Id" = NULLIF(current_setting('app.current_user_id', true), '')) WITH CHECK ("auth_Id" = NULLIF(current_setting('app.current_user_id', true), ''));
CREATE POLICY "posts_delete_own" ON "public"."posts" FOR DELETE TO loop_app USING ("auth_Id" = NULLIF(current_setting('app.current_user_id', true), ''));

ALTER TABLE "public"."comments" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."comments" FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "comments_select_authenticated" ON "public"."comments";
DROP POLICY IF EXISTS "comments_insert_own" ON "public"."comments";
DROP POLICY IF EXISTS "comments_update_own" ON "public"."comments";
DROP POLICY IF EXISTS "comments_delete_own" ON "public"."comments";
CREATE POLICY "comments_select_authenticated" ON "public"."comments" FOR SELECT TO loop_app USING (NULLIF(current_setting('app.current_user_id', true), '') IS NOT NULL);
CREATE POLICY "comments_insert_own" ON "public"."comments" FOR INSERT TO loop_app WITH CHECK ("auth_Id" = NULLIF(current_setting('app.current_user_id', true), ''));
CREATE POLICY "comments_update_own" ON "public"."comments" FOR UPDATE TO loop_app USING ("auth_Id" = NULLIF(current_setting('app.current_user_id', true), '')) WITH CHECK ("auth_Id" = NULLIF(current_setting('app.current_user_id', true), ''));
CREATE POLICY "comments_delete_own" ON "public"."comments" FOR DELETE TO loop_app USING ("auth_Id" = NULLIF(current_setting('app.current_user_id', true), ''));

ALTER TABLE "public"."post_votes" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."post_votes" FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "post_votes_select_authenticated" ON "public"."post_votes";
DROP POLICY IF EXISTS "post_votes_insert_own" ON "public"."post_votes";
DROP POLICY IF EXISTS "post_votes_update_own" ON "public"."post_votes";
DROP POLICY IF EXISTS "post_votes_delete_own" ON "public"."post_votes";
CREATE POLICY "post_votes_select_authenticated" ON "public"."post_votes" FOR SELECT TO loop_app USING (NULLIF(current_setting('app.current_user_id', true), '') IS NOT NULL);
CREATE POLICY "post_votes_insert_own" ON "public"."post_votes" FOR INSERT TO loop_app WITH CHECK ("auth_Id" = NULLIF(current_setting('app.current_user_id', true), ''));
CREATE POLICY "post_votes_update_own" ON "public"."post_votes" FOR UPDATE TO loop_app USING ("auth_Id" = NULLIF(current_setting('app.current_user_id', true), '')) WITH CHECK ("auth_Id" = NULLIF(current_setting('app.current_user_id', true), ''));
CREATE POLICY "post_votes_delete_own" ON "public"."post_votes" FOR DELETE TO loop_app USING ("auth_Id" = NULLIF(current_setting('app.current_user_id', true), ''));

ALTER TABLE "public"."comment_votes" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."comment_votes" FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "comment_votes_select_authenticated" ON "public"."comment_votes";
DROP POLICY IF EXISTS "comment_votes_insert_own" ON "public"."comment_votes";
DROP POLICY IF EXISTS "comment_votes_update_own" ON "public"."comment_votes";
DROP POLICY IF EXISTS "comment_votes_delete_own" ON "public"."comment_votes";
CREATE POLICY "comment_votes_select_authenticated" ON "public"."comment_votes" FOR SELECT TO loop_app USING (NULLIF(current_setting('app.current_user_id', true), '') IS NOT NULL);
CREATE POLICY "comment_votes_insert_own" ON "public"."comment_votes" FOR INSERT TO loop_app WITH CHECK ("auth_Id" = NULLIF(current_setting('app.current_user_id', true), ''));
CREATE POLICY "comment_votes_update_own" ON "public"."comment_votes" FOR UPDATE TO loop_app USING ("auth_Id" = NULLIF(current_setting('app.current_user_id', true), '')) WITH CHECK ("auth_Id" = NULLIF(current_setting('app.current_user_id', true), ''));
CREATE POLICY "comment_votes_delete_own" ON "public"."comment_votes" FOR DELETE TO loop_app USING ("auth_Id" = NULLIF(current_setting('app.current_user_id', true), ''));

ALTER TABLE "public"."uni-comments" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."uni-comments" FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "uni_comments_select_authenticated" ON "public"."uni-comments";
DROP POLICY IF EXISTS "uni_comments_insert_own" ON "public"."uni-comments";
DROP POLICY IF EXISTS "uni_comments_update_own" ON "public"."uni-comments";
DROP POLICY IF EXISTS "uni_comments_delete_own" ON "public"."uni-comments";
CREATE POLICY "uni_comments_select_authenticated" ON "public"."uni-comments" FOR SELECT TO loop_app USING (NULLIF(current_setting('app.current_user_id', true), '') IS NOT NULL);
CREATE POLICY "uni_comments_insert_own" ON "public"."uni-comments" FOR INSERT TO loop_app WITH CHECK (NULLIF(current_setting('app.current_user_id', true), '') IS NOT NULL AND "auth_Id"::text = NULLIF(current_setting('app.current_numeric_user_id', true), ''));
CREATE POLICY "uni_comments_update_own" ON "public"."uni-comments" FOR UPDATE TO loop_app USING (NULLIF(current_setting('app.current_user_id', true), '') IS NOT NULL AND "auth_Id"::text = NULLIF(current_setting('app.current_numeric_user_id', true), '')) WITH CHECK (NULLIF(current_setting('app.current_user_id', true), '') IS NOT NULL AND "auth_Id"::text = NULLIF(current_setting('app.current_numeric_user_id', true), ''));
CREATE POLICY "uni_comments_delete_own" ON "public"."uni-comments" FOR DELETE TO loop_app USING (NULLIF(current_setting('app.current_user_id', true), '') IS NOT NULL AND "auth_Id"::text = NULLIF(current_setting('app.current_numeric_user_id', true), ''));

ALTER TABLE "public"."uni-replies" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."uni-replies" FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "uni_replies_select_authenticated" ON "public"."uni-replies";
DROP POLICY IF EXISTS "uni_replies_insert_own" ON "public"."uni-replies";
DROP POLICY IF EXISTS "uni_replies_update_own" ON "public"."uni-replies";
DROP POLICY IF EXISTS "uni_replies_delete_own" ON "public"."uni-replies";
CREATE POLICY "uni_replies_select_authenticated" ON "public"."uni-replies" FOR SELECT TO loop_app USING (NULLIF(current_setting('app.current_user_id', true), '') IS NOT NULL);
CREATE POLICY "uni_replies_insert_own" ON "public"."uni-replies" FOR INSERT TO loop_app WITH CHECK (NULLIF(current_setting('app.current_user_id', true), '') IS NOT NULL AND "auth_Id"::text = NULLIF(current_setting('app.current_numeric_user_id', true), ''));
CREATE POLICY "uni_replies_update_own" ON "public"."uni-replies" FOR UPDATE TO loop_app USING (NULLIF(current_setting('app.current_user_id', true), '') IS NOT NULL AND "auth_Id"::text = NULLIF(current_setting('app.current_numeric_user_id', true), '')) WITH CHECK (NULLIF(current_setting('app.current_user_id', true), '') IS NOT NULL AND "auth_Id"::text = NULLIF(current_setting('app.current_numeric_user_id', true), ''));
CREATE POLICY "uni_replies_delete_own" ON "public"."uni-replies" FOR DELETE TO loop_app USING (NULLIF(current_setting('app.current_user_id', true), '') IS NOT NULL AND "auth_Id"::text = NULLIF(current_setting('app.current_numeric_user_id', true), ''));

ALTER TABLE "public"."uni-votes" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."uni-votes" FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "uni_votes_select_authenticated" ON "public"."uni-votes";
DROP POLICY IF EXISTS "uni_votes_insert_own" ON "public"."uni-votes";
DROP POLICY IF EXISTS "uni_votes_update_own" ON "public"."uni-votes";
DROP POLICY IF EXISTS "uni_votes_delete_own" ON "public"."uni-votes";
CREATE POLICY "uni_votes_select_authenticated" ON "public"."uni-votes" FOR SELECT TO loop_app USING (NULLIF(current_setting('app.current_user_id', true), '') IS NOT NULL);
CREATE POLICY "uni_votes_insert_own" ON "public"."uni-votes" FOR INSERT TO loop_app WITH CHECK (NULLIF(current_setting('app.current_user_id', true), '') IS NOT NULL AND "auth_Id"::text = NULLIF(current_setting('app.current_numeric_user_id', true), ''));
CREATE POLICY "uni_votes_update_own" ON "public"."uni-votes" FOR UPDATE TO loop_app USING (NULLIF(current_setting('app.current_user_id', true), '') IS NOT NULL AND "auth_Id"::text = NULLIF(current_setting('app.current_numeric_user_id', true), '')) WITH CHECK (NULLIF(current_setting('app.current_user_id', true), '') IS NOT NULL AND "auth_Id"::text = NULLIF(current_setting('app.current_numeric_user_id', true), ''));
CREATE POLICY "uni_votes_delete_own" ON "public"."uni-votes" FOR DELETE TO loop_app USING (NULLIF(current_setting('app.current_user_id', true), '') IS NOT NULL AND "auth_Id"::text = NULLIF(current_setting('app.current_numeric_user_id', true), ''));
