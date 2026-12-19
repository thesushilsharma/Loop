ALTER TABLE "public"."universities"
  ADD COLUMN IF NOT EXISTS "student_count" varchar(64),
  ADD COLUMN IF NOT EXISTS "featured" boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "catalog_rating" double precision,
  ADD COLUMN IF NOT EXISTS "catalog_review_count" integer NOT NULL DEFAULT 0;

CREATE OR REPLACE FUNCTION "public"."get_public_landing_universities"(p_limit integer DEFAULT 20)
RETURNS TABLE (
  university_id integer,
  title varchar(100),
  country varchar(100),
  region varchar(100),
  address text,
  image_url varchar(255),
  student_count varchar(64),
  featured boolean,
  average_rating double precision,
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
      WHEN COUNT(r.review_id) > 0 THEN ROUND(AVG(r.rating)::numeric, 1)::double precision
      ELSE COALESCE(u.catalog_rating, 0)
    END AS average_rating,
    CASE
      WHEN COUNT(r.review_id) > 0 THEN COUNT(r.review_id)::integer
      ELSE COALESCE(u.catalog_review_count, 0)
    END AS review_count
  FROM public.universities u
  LEFT JOIN public.reviews r ON u.university_id = r.university_id
  GROUP BY u.university_id
  ORDER BY u.featured DESC, average_rating DESC, u.university_id ASC
  LIMIT GREATEST(1, LEAST(COALESCE(p_limit, 20), 50));
$$;

REVOKE ALL ON FUNCTION "public"."get_public_landing_universities"(integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION "public"."get_public_landing_universities"(integer) TO loop_app;
