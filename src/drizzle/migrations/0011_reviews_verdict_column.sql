-- Replace integer `reviews.rating` column with explicit verdict strings
-- ('skip' | 'mixed' | 'go-for-it' | 'top-pick') and update
-- `public.get_public_landing_universities` to aggregate `r.verdict` using
-- equal-interval ordinal weights (1..4).

ALTER TABLE "public"."reviews"
  ADD COLUMN IF NOT EXISTS "verdict" varchar(16);

UPDATE "public"."reviews"
SET "verdict" = CASE
  WHEN "rating" >= 5 THEN 'top-pick'
  WHEN "rating" >= 4 THEN 'go-for-it'
  WHEN "rating" >= 3 THEN 'mixed'
  ELSE 'skip'
END
WHERE "verdict" IS NULL;

ALTER TABLE "public"."reviews"
  ALTER COLUMN "verdict" SET NOT NULL;

ALTER TABLE "public"."reviews"
  DROP CONSTRAINT IF EXISTS "reviews_verdict_check";

ALTER TABLE "public"."reviews"
  ADD CONSTRAINT "reviews_verdict_check"
  CHECK ("verdict" IN ('skip', 'mixed', 'go-for-it', 'top-pick'));

ALTER TABLE "public"."reviews"
  DROP COLUMN IF EXISTS "rating";

DROP FUNCTION IF EXISTS "public"."get_public_landing_universities"(integer);

CREATE FUNCTION "public"."get_public_landing_universities"(p_limit integer DEFAULT 20)
RETURNS TABLE (
  university_id integer,
  title varchar(100),
  country varchar(100),
  region varchar(100),
  address text,
  image_url varchar(255),
  student_count varchar(64),
  tuition_tier varchar(8),
  tuition_range varchar(64),
  featured boolean,
  verdict varchar(16),
  review_count integer
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT
    u.university_id,
    u.title,
    u.country,
    u.region,
    u.address,
    u.image_url,
    u.student_count,
    u.tuition_tier,
    u.tuition_range,
    u.featured,
    CASE
      WHEN COUNT(r.review_id) > 0 THEN
        CASE
          WHEN AVG(
            CASE r.verdict
              WHEN 'top-pick' THEN 4
              WHEN 'go-for-it' THEN 3
              WHEN 'mixed' THEN 2
              ELSE 1
            END
          ) >= 3.5 THEN 'top-pick'
          WHEN AVG(
            CASE r.verdict
              WHEN 'top-pick' THEN 4
              WHEN 'go-for-it' THEN 3
              WHEN 'mixed' THEN 2
              ELSE 1
            END
          ) >= 2.5 THEN 'go-for-it'
          WHEN AVG(
            CASE r.verdict
              WHEN 'top-pick' THEN 4
              WHEN 'go-for-it' THEN 3
              WHEN 'mixed' THEN 2
              ELSE 1
            END
          ) >= 1.5 THEN 'mixed'
          ELSE 'skip'
        END
      ELSE NULL
    END::varchar(16) AS verdict,
    COUNT(r.review_id)::integer AS review_count
  FROM public.universities u
  LEFT JOIN public.reviews r ON u.university_id = r.university_id
  GROUP BY u.university_id
  ORDER BY
    u.featured DESC,
    review_count DESC,
    CASE
      WHEN COUNT(r.review_id) > 0 THEN
        AVG(
          CASE r.verdict
            WHEN 'top-pick' THEN 4
            WHEN 'go-for-it' THEN 3
            WHEN 'mixed' THEN 2
            ELSE 1
          END
        )
      ELSE 0
    END DESC,
    u.university_id ASC
  LIMIT GREATEST(1, LEAST(COALESCE(p_limit, 20), 50));
$$;

REVOKE ALL ON FUNCTION "public"."get_public_landing_universities"(integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION "public"."get_public_landing_universities"(integer) TO loop_app;
