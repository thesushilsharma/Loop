-- Seed script generated from `demoDataset` in src/lib/dev/break-ui-fixtures.ts
-- Run against a development/preview Neon branch as the table owner (or with appropriate permissions).

BEGIN;

-- 1. Demo Users
INSERT INTO "public"."users" ("auth_Id", "name", "email", "created_at")
VALUES
  ('user_demo_1', 'Jane Doe', 'jane@example.com', '2026-12-12T12:00:00Z'),
  ('user_demo_2', 'Sam Lee', 'sam@example.test', '2026-12-12T12:00:00Z'),
  ('user_demo_3', 'Alex Mercer', 'alex@example.org', '2026-12-12T12:00:00Z')
ON CONFLICT ("auth_Id") DO NOTHING;

-- 2. Demo Universities
INSERT INTO "public"."universities" (
  "university_id",
  "title",
  "description",
  "country",
  "region",
  "address",
  "maps_url",
  "image_url",
  "website_url",
  "linkedin_url",
  "student_count",
  "tuition_tier",
  "tuition_range",
  "featured",
  "created_at"
)
VALUES
  (
    1,
    'Massachusetts Institute of Technology',
    'Research university in Cambridge known for engineering, computing, and hands-on science labs.',
    'United States',
    'Massachusetts',
    '77 Massachusetts Ave, Cambridge, MA 02139',
    NULL,
    NULL,
    'https://example.com/mit',
    NULL,
    '11,500+ students',
    '$$$$',
    '~$60k – $64k / yr',
    true,
    '2026-12-12T12:00:00Z'
  ),
  (
    2,
    'University of Oxford',
    'Collegiate research university offering tutorial-based undergraduate degrees across humanities and sciences.',
    'United Kingdom',
    'Oxfordshire',
    'Wellington Square, Oxford OX1 2JD',
    NULL,
    NULL,
    'https://example.com/oxford',
    NULL,
    '24,000+ students',
    '$$$',
    '~$35k – $48k / yr',
    false,
    '2026-12-12T12:00:00Z'
  )
ON CONFLICT ("university_id") DO NOTHING;

-- 3. Demo Reviews
INSERT INTO "public"."reviews" (
  "review_id",
  "auth_Id",
  "university_id",
  "verdict",
  "content",
  "votes",
  "created_at",
  "updated_at"
)
VALUES
  (
    1,
    'user_demo_1',
    1,
    'top-pick',
    'Great makerspaces and supportive peers.',
    12,
    '2026-12-12T12:00:00Z',
    '2026-12-12T12:00:00Z'
  ),
  (
    2,
    'user_demo_3',
    1,
    'go-for-it',
    'Tough coursework, awesome research opportunities.',
    4,
    '2026-12-12T12:00:00Z',
    '2026-12-12T12:00:00Z'
  ),
  (
    3,
    'user_demo_2',
    2,
    'top-pick',
    'Tutorials push your thinking every week.',
    8,
    '2026-12-12T12:00:00Z',
    '2026-12-12T12:00:00Z'
  )
ON CONFLICT ("review_id") DO NOTHING;

-- 4. Demo Suggestions (`posts`)
-- Note: post_id 102 uses universityId = 0 in client fixtures, mapped here to university_id = 2
-- to satisfy the NOT NULL foreign key constraint on posts(university_id).
INSERT INTO "public"."posts" (
  "post_id",
  "auth_Id",
  "university_id",
  "title",
  "content",
  "is_up_vote",
  "created_at",
  "updated_at"
)
VALUES
  (
    101,
    'user_demo_1',
    1,
    'Add course workload tags to university reviews',
    'It would help incoming students filter reviews by department and average weekly workload hours.',
    true,
    '2026-12-12T10:00:00Z',
    '2026-12-12T10:00:00Z'
  ),
  (
    102,
    'user_demo_2',
    2,
    'Dark mode contrast pass on campus maps',
    'Keep map containers readable when switching themes at night.',
    false,
    '2026-12-11T14:00:00Z',
    '2026-12-11T14:00:00Z'
  )
ON CONFLICT ("post_id") DO NOTHING;

-- 5. Demo Post Votes
INSERT INTO "public"."post_votes" ("auth_Id", "post_id", "is_upvote", "created_at")
SELECT v."auth_Id", v."post_id", v."is_upvote", v."created_at"
FROM (
  VALUES
    ('user_demo_1', 101, true, '2026-12-12T10:00:00Z'::timestamp),
    ('user_demo_2', 102, false, '2026-12-11T14:00:00Z'::timestamp)
) AS v("auth_Id", "post_id", "is_upvote", "created_at")
WHERE NOT EXISTS (
  SELECT 1
  FROM "public"."post_votes" pv
  WHERE pv."auth_Id" = v."auth_Id" AND pv."post_id" = v."post_id"
);

-- 6. Sync serial sequences
SELECT setval(
  pg_get_serial_sequence('public.universities', 'university_id'),
  COALESCE((SELECT MAX("university_id") FROM "public"."universities"), 1)
);
SELECT setval(
  pg_get_serial_sequence('public.reviews', 'review_id'),
  COALESCE((SELECT MAX("review_id") FROM "public"."reviews"), 1)
);
SELECT setval(
  pg_get_serial_sequence('public.posts', 'post_id'),
  COALESCE((SELECT MAX("post_id") FROM "public"."posts"), 1)
);
SELECT setval(
  pg_get_serial_sequence('public.post_votes', 'vote_id'),
  COALESCE((SELECT MAX("vote_id") FROM "public"."post_votes"), 1)
);

COMMIT;
