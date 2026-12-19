-- Add global universities (USA, Australia, Nepal, India) alongside existing UAE institutions.
-- Idempotent insert matching by case-insensitive title so repeated runs do not duplicate rows.

INSERT INTO "public"."universities" (
  "title",
  "description",
  "country",
  "region",
  "address",
  "image_url",
  "website_url",
  "student_count",
  "featured",
  "catalog_rating",
  "catalog_review_count"
)
SELECT
  v."title",
  v."description",
  v."country",
  v."region",
  v."address",
  v."image_url",
  v."website_url",
  v."student_count",
  v."featured",
  v."catalog_rating",
  v."catalog_review_count"
FROM (
  VALUES
    -- USA
    (
      'Massachusetts Institute of Technology',
      'Private land-grant research university in Cambridge renowned for engineering, computer science, and hands-on scientific discovery.',
      'USA',
      'Cambridge, MA',
      '77 Massachusetts Ave, Cambridge, MA 02139, USA',
      'https://images.unsplash.com/photo-1564981797816-1043664bf78d?w=800&auto=format&fit=crop',
      'https://www.mit.edu/',
      '~11,500+ students',
      true,
      4.9,
      1247
    ),
    (
      'Stanford University',
      'Leading private research university in Silicon Valley known for entrepreneurship, engineering, and interdisciplinary scholarship.',
      'USA',
      'Stanford, CA',
      '450 Jane Stanford Way, Stanford, CA 94305, USA',
      'https://images.unsplash.com/photo-1541625602330-2277a4c46182?w=800&auto=format&fit=crop',
      'https://www.stanford.edu/',
      '~17,000+ students',
      true,
      4.9,
      1156
    ),
    (
      'Harvard University',
      'Historic Ivy League research university in Cambridge celebrated for liberal arts, law, medicine, and global research.',
      'USA',
      'Cambridge, MA',
      'Massachusetts Hall, Cambridge, MA 02138, USA',
      'https://images.unsplash.com/photo-1559135197-8a45ea74d367?w=800&auto=format&fit=crop',
      'https://www.harvard.edu/',
      '~21,000+ students',
      true,
      4.9,
      1410
    ),
    -- Australia
    (
      'University of Melbourne',
      'Public research university in Victoria recognized for graduate breadth, biomedical sciences, and an active Parkville campus.',
      'Australia',
      'Melbourne, VIC',
      'Grattan St, Parkville VIC 3010, Australia',
      'https://images.unsplash.com/photo-1514395462725-fb4566210144?w=800&auto=format&fit=crop',
      'https://www.unimelb.edu.au/',
      '~54,000+ students',
      true,
      4.8,
      932
    ),
    (
      'University of Sydney',
      'Australia''s first university, pairing sandstone heritage with strong engineering, health sciences, and international cohorts.',
      'Australia',
      'Sydney, NSW',
      'Camperdown NSW 2050, Australia',
      'https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?w=800&auto=format&fit=crop',
      'https://www.sydney.edu.au/',
      '~70,000+ students',
      true,
      4.8,
      874
    ),
    (
      'Australian National University',
      'National public research university in Canberra focused on public policy, physical sciences, and small-group research.',
      'Australia',
      'Canberra, ACT',
      'Acton ACT 2601, Australia',
      'https://images.unsplash.com/photo-1523482580672-f109ba8cb9be?w=800&auto=format&fit=crop',
      'https://www.anu.edu.au/',
      '~21,000+ students',
      false,
      4.7,
      615
    ),
    -- Nepal
    (
      'Tribhuvan University',
      'Nepal''s oldest and largest national public university in Kirtipur spanning humanities, sciences, medicine, and engineering.',
      'Nepal',
      'Kirtipur, Kathmandu',
      'Kirtipur, Kathmandu 44618, Nepal',
      'https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=800&auto=format&fit=crop',
      'https://tu.edu.np/',
      '~400,000+ students',
      true,
      4.5,
      720
    ),
    (
      'Kathmandu University',
      'Autonomous not-for-profit university in Dhulikhel known for engineering, computing, management, and mountain campus life.',
      'Nepal',
      'Dhulikhel, Kavrepalanchok',
      'Dhulikhel 45200, Kavrepalanchok, Nepal',
      'https://images.unsplash.com/photo-1518002171953-a080ee817e1f?w=800&auto=format&fit=crop',
      'https://ku.edu.np/',
      '~18,000+ students',
      false,
      4.7,
      412
    ),
    (
      'Pokhara University',
      'Public university in Pokhara offering applied sciences, health, engineering, and management programs across western Nepal.',
      'Nepal',
      'Pokhara',
      'Pokhara 33700, Kaski, Nepal',
      'https://images.unsplash.com/photo-1558799401-1dcba79834c2?w=800&auto=format&fit=crop',
      'https://pu.edu.np/',
      '~35,000+ students',
      false,
      4.4,
      298
    ),
    -- India
    (
      'Indian Institute of Technology Bombay',
      'Premier public engineering and research institute in Powai celebrated for technical rigor, labs, and vibrant hostel culture.',
      'India',
      'Mumbai, Maharashtra',
      'Powai, Mumbai, Maharashtra 400076, India',
      'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=800&auto=format&fit=crop',
      'https://www.iitb.ac.in/',
      '~13,000+ students',
      true,
      4.9,
      1120
    ),
    (
      'Indian Institute of Science',
      'India''s flagship research university in Bengaluru dedicated to pure sciences, computing, and advanced graduate engineering.',
      'India',
      'Bengaluru, Karnataka',
      'CV Raman Rd, Bengaluru, Karnataka 560012, India',
      'https://images.unsplash.com/photo-1596176530529-78163a4f7af2?w=800&auto=format&fit=crop',
      'https://iisc.ac.in/',
      '~5,000+ students',
      true,
      4.9,
      785
    ),
    (
      'University of Delhi',
      'Central collegiate university in New Delhi uniting North and South Campus colleges across arts, commerce, law, and sciences.',
      'India',
      'New Delhi',
      'Benito Juarez Marg, South Campus, New Delhi 110021, India',
      'https://images.unsplash.com/photo-1587474260584-136574528ed5?w=800&auto=format&fit=crop',
      'https://www.du.ac.in/',
      '~600,000+ students',
      false,
      4.6,
      940
    )
) AS v (
  "title",
  "description",
  "country",
  "region",
  "address",
  "image_url",
  "website_url",
  "student_count",
  "featured",
  "catalog_rating",
  "catalog_review_count"
)
WHERE NOT EXISTS (
  SELECT 1
  FROM "public"."universities" u
  WHERE LOWER(u."title") = LOWER(v."title")
);
