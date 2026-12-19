-- Replace catalog_verdict / catalog_review_count with real student-decision
-- tuition metadata (`tuition_tier` & `tuition_range`) and derive review counts
-- & verdicts strictly from `public.reviews`.

ALTER TABLE "public"."universities"
  ADD COLUMN IF NOT EXISTS "tuition_tier" varchar(8),
  ADD COLUMN IF NOT EXISTS "tuition_range" varchar(64);

ALTER TABLE "public"."universities"
  DROP CONSTRAINT IF EXISTS "universities_tuition_tier_check";

ALTER TABLE "public"."universities"
  ADD CONSTRAINT "universities_tuition_tier_check"
  CHECK (
    "tuition_tier" IS NULL
    OR "tuition_tier" IN ('$', '$$', '$$$', '$$$$')
  );

UPDATE "public"."universities" AS u
SET
  "tuition_tier" = v."tuition_tier",
  "tuition_range" = v."tuition_range"
FROM (
  VALUES
    ('Khalifa University', '$$$', '~$22k – $28k / yr'),
    ('United Arab Emirates University', '$$', '~$12k – $16k / yr'),
    ('American University of Sharjah', '$$$', '~$26k – $30k / yr'),
    ('University of Wollongong in Dubai', '$$$', '~$16k – $22k / yr'),
    ('Middlesex University Dubai', '$$$', '~$16k – $21k / yr'),
    ('Canadian University Dubai', '$$$', '~$18k – $23k / yr'),
    ('Heriot-Watt University Dubai', '$$$', '~$18k – $24k / yr'),
    ('University of Birmingham Dubai', '$$$', '~$27k – $34k / yr'),
    ('American University in Dubai', '$$$', '~$26k – $29k / yr'),
    ('Manipal Academy of Higher Education', '$$', '~$11k – $15k / yr'),
    ('University of Sharjah', '$$', '~$11k – $17k / yr'),
    ('New York University Abu Dhabi', '$$$$', '~$60k – $65k / yr'),
    ('Abu Dhabi University', '$$', '~$13k – $19k / yr'),
    ('Zayed University', '$$', '~$12k – $18k / yr'),
    ('Massachusetts Institute of Technology', '$$$$', '~$60k – $64k / yr'),
    ('Stanford University', '$$$$', '~$62k – $66k / yr'),
    ('Harvard University', '$$$$', '~$56k – $62k / yr'),
    ('University of Melbourne', '$$$', '~$28k – $37k / yr'),
    ('University of Sydney', '$$$', '~$29k – $38k / yr'),
    ('Australian National University', '$$$', '~$26k – $34k / yr'),
    ('Tribhuvan University', '$', '~$300 – $1.2k / yr'),
    ('Kathmandu University', '$$', '~$2.5k – $5.5k / yr'),
    ('Pokhara University', '$', '~$1k – $2.5k / yr'),
    ('Indian Institute of Technology Bombay', '$', '~$2.5k – $3.5k / yr'),
    ('Indian Institute of Science', '$', '~$500 – $1.5k / yr'),
    ('University of Delhi', '$', '~$200 – $600 / yr')
) AS v ("title", "tuition_tier", "tuition_range")
WHERE LOWER(u."title") = LOWER(v."title");

ALTER TABLE "public"."universities"
  DROP CONSTRAINT IF EXISTS "universities_catalog_verdict_check";

ALTER TABLE "public"."universities"
  DROP COLUMN IF EXISTS "catalog_verdict",
  DROP COLUMN IF EXISTS "catalog_review_count";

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
          WHEN AVG(r.rating) >= 4.5 THEN 'top-pick'
          WHEN AVG(r.rating) >= 3.5 THEN 'go-for-it'
          WHEN AVG(r.rating) >= 2.0 THEN 'mixed'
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
        CASE
          WHEN AVG(r.rating) >= 4.5 THEN 4
          WHEN AVG(r.rating) >= 3.5 THEN 3
          WHEN AVG(r.rating) >= 2.0 THEN 2
          ELSE 1
        END
      ELSE 0
    END DESC,
    u.university_id ASC
  LIMIT GREATEST(1, LEAST(COALESCE(p_limit, 20), 50));
$$;

REVOKE ALL ON FUNCTION "public"."get_public_landing_universities"(integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION "public"."get_public_landing_universities"(integer) TO loop_app;
