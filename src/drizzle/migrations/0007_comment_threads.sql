ALTER TABLE "public"."comments"
  ADD COLUMN IF NOT EXISTS "parent_comment_id" integer
  REFERENCES "public"."comments"("comment_id") ON DELETE CASCADE;

CREATE INDEX IF NOT EXISTS "comment_parent_idx"
  ON "public"."comments" USING btree ("parent_comment_id");
