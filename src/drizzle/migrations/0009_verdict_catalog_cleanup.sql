-- Replace numeric catalog/legacy rating columns on `universities` with
-- verdict-based `catalog_verdict` ('skip' | 'mixed' | 'go-for-it' | 'top-pick')
-- and update `get_public_landing_universities` to return `verdict`.

ALTER TABLE "public"."universities"
  ADD COLUMN IF NOT EXISTS "catalog_verdict" varchar(16);

UPDATE "public"."universities"
SET "catalog_verdict" = CASE
  WHEN "catalog_rating" >= 4.8 THEN 'top-pick'
  WHEN "catalog_rating" >= 4.6 THEN 'go-for-it'
  WHEN "catalog_rating" >= 4.0 THEN 'mixed'
  WHEN "catalog_rating" IS NOT NULL THEN 'skip'
  ELSE NULL
END
WHERE "catalog_verdict" IS NULL;

ALTER TABLE "public"."universities"
  DROP CONSTRAINT IF EXISTS "universities_catalog_verdict_check";

ALTER TABLE "public"."universities"
  ADD CONSTRAINT "universities_catalog_verdict_check"
  CHECK (
    "catalog_verdict" IS NULL
    OR "catalog_verdict" IN ('skip', 'mixed', 'go-for-it', 'top-pick')
  );

ALTER TABLE "public"."universities"
  DROP COLUMN IF EXISTS "rating",
  DROP COLUMN IF EXISTS "catalog_rating";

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
    u.featured,
    CASE
      WHEN COUNT(r.review_id) > 0 THEN
        CASE
          WHEN AVG(r.rating) >= 4.5 THEN 'top-pick'
          WHEN AVG(r.rating) >= 3.5 THEN 'go-for-it'
          WHEN AVG(r.rating) >= 2.0 THEN 'mixed'
          ELSE 'skip'
        END
      ELSE u.catalog_verdict
    END::varchar(16) AS verdict,
    CASE
      WHEN COUNT(r.review_id) > 0 THEN COUNT(r.review_id)::integer
      ELSE COALESCE(u.catalog_review_count, 0)
    END AS review_count
  FROM public.universities u
  LEFT JOIN public.reviews r ON u.university_id = r.university_id
  GROUP BY u.university_id
  ORDER BY
    u.featured DESC,
    CASE
      WHEN COUNT(r.review_id) > 0 THEN
        CASE
          WHEN AVG(r.rating) >= 4.5 THEN 4
          WHEN AVG(r.rating) >= 3.5 THEN 3
          WHEN AVG(r.rating) >= 2.0 THEN 2
          ELSE 1
        END
      ELSE
        CASE u.catalog_verdict
          WHEN 'top-pick' THEN 4
          WHEN 'go-for-it' THEN 3
          WHEN 'mixed' THEN 2
          WHEN 'skip' THEN 1
          ELSE 0
        END
    END DESC,
    review_count DESC,
    u.university_id ASC
  LIMIT GREATEST(1, LEAST(COALESCE(p_limit, 20), 50));
$$;

REVOKE ALL ON FUNCTION "public"."get_public_landing_universities"(integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION "public"."get_public_landing_universities"(integer) TO loop_app;
