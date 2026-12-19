ALTER TABLE "public"."reviews"
  ADD COLUMN IF NOT EXISTS "topic" varchar(32);

ALTER TABLE "public"."posts"
  ADD COLUMN IF NOT EXISTS "topic" varchar(32);
