import type {
  DashboardActivityItem,
  DashboardUniversityItem,
} from "@/components/dashboard-view";
import type { AppUser } from "@/lib/auth/types";
import type { SentimentTierId } from "@/lib/sentiment-tiers";
import type { University } from "@/lib/types";
import type { SuggestionPost } from "@/lib/types/suggestions";

export type BreakUiMode = "demo" | "worst" | "empty" | "one" | "huge";

export interface BreakUiReviewItem {
  id: number;
  verdict: SentimentTierId;
  content: string;
  votes: number;
  created_at: Date | null;
  updated_at: Date | null;
  users: { email: string };
}

export interface BreakUiDataset {
  user: AppUser | null;
  isAuthenticated: boolean;
  recentActivity: DashboardActivityItem[];
  trendingUniversities: DashboardUniversityItem[];
  universities: University[];
  reviewsByUniversityId: Record<string, BreakUiReviewItem[]>;
  suggestions: SuggestionPost[];
}

const now = new Date("2026-12-12T12:00:00Z");

const demoDataset: BreakUiDataset = {
  isAuthenticated: true,
  user: {
    id: "user_demo_1",
    name: "Jane Doe",
    email: "jane@example.com",
    image: null,
  },
  recentActivity: [
    {
      text: "Your review of MIT was upvoted 12 times",
      time: "2h ago",
      type: "upvote",
    },
    {
      text: "John reviewed Stanford University",
      time: "2h ago",
      type: "review",
    },
    {
      text: "New discussion: 'Best CS programs in the US'",
      time: "3h ago",
      type: "discussion",
    },
  ],
  trendingUniversities: [
    { name: "Harvard", verdict: "top-pick", reviews: 1250 },
    { name: "MIT", verdict: "top-pick", reviews: 980 },
    { name: "Stanford", verdict: "go-for-it", reviews: 890 },
  ],
  universities: [
    {
      universityId: 1,
      title: "Massachusetts Institute of Technology",
      description:
        "Research university in Cambridge known for engineering, computing, and hands-on science labs.",
      country: "United States",
      region: "Massachusetts",
      address: "77 Massachusetts Ave, Cambridge, MA 02139",
      maps: null,
      imageUrl: null,
      websiteLink: "https://example.com/mit",
      linkedinLink: null,
      studentCount: "11,500+ students",
      tuitionTier: "$$$$",
      tuitionRange: "~$60k – $64k / yr",
      featured: true,
      createdAt: now,
    },
    {
      universityId: 2,
      title: "University of Oxford",
      description:
        "Collegiate research university offering tutorial-based undergraduate degrees across humanities and sciences.",
      country: "United Kingdom",
      region: "Oxfordshire",
      address: "Wellington Square, Oxford OX1 2JD",
      maps: null,
      imageUrl: null,
      websiteLink: "https://example.com/oxford",
      linkedinLink: null,
      studentCount: "24,000+ students",
      tuitionTier: "$$$",
      tuitionRange: "~$35k – $48k / yr",
      featured: false,
      createdAt: now,
    },
  ],
  reviewsByUniversityId: {
    "1": [
      {
        id: 1,
        verdict: "top-pick",
        content: "Great makerspaces and supportive peers.",
        votes: 12,
        created_at: now,
        updated_at: now,
        users: { email: "jane@example.com" },
      },
      {
        id: 2,
        verdict: "go-for-it",
        content: "Tough coursework, awesome research opportunities.",
        votes: 4,
        created_at: now,
        updated_at: now,
        users: { email: "alex@example.org" },
      },
    ],
    "2": [
      {
        id: 3,
        verdict: "top-pick",
        content: "Tutorials push your thinking every week.",
        votes: 8,
        created_at: now,
        updated_at: now,
        users: { email: "sam@example.test" },
      },
    ],
  },
  suggestions: [
    {
      postId: 101,
      authId: "user_demo_1",
      universityId: 1,
      title: "Add course workload tags to university reviews",
      content:
        "It would help incoming students filter reviews by department and average weekly workload hours.",
      isUpVote: true,
      upvotes: 18,
      downvotes: 2,
      totalVotes: 16,
      createdAt: new Date("2026-12-12T10:00:00Z"),
      updatedAt: new Date("2026-12-12T10:00:00Z"),
      user: { name: "Jane Doe", emailId: "jane@example.com" },
      comments: [],
    },
    {
      postId: 102,
      authId: "user_demo_2",
      universityId: 0,
      title: "Dark mode contrast pass on campus maps",
      content: "Keep map containers readable when switching themes at night.",
      isUpVote: false,
      upvotes: 7,
      downvotes: 1,
      totalVotes: 6,
      createdAt: new Date("2026-12-11T14:00:00Z"),
      updatedAt: new Date("2026-12-11T14:00:00Z"),
      user: { name: "Sam Lee", emailId: "sam@example.test" },
      comments: [],
    },
  ],
};

const worstDataset: BreakUiDataset = {
  isAuthenticated: true,
  user: {
    id: "user_worst_1",
    name: "Aleksandra Wiśniewska-Kowalczyk Christopher Alexander Montgomery III",
    email: "bartholomew.fitzgerald@northwind-industries-holdings.example.com",
    image: "https://example.com/broken-avatar-404.png",
  },
  recentActivity: [
    {
      text: "bartholomew.fitzgerald@northwind-industries-holdings.example.com reviewed Rheinisch-Westfälische Technische Hochschule Aachen (RWTH)",
      time: "12 days ago",
      type: "review",
    },
    {
      text: "Đặng Thị Ngọc Hân commented on Paramètres de confidentialité et de sécurité",
      time: "just now",
      type: "comment",
    },
    {
      text: "نور الهدى عبد الرحمن started a discussion: https://example.com/workspaces/acme/projects/q3-launch/docs/9f8e7d6c5b4a?tab=comments&filter=unresolved",
      time: "11 months ago",
      type: "discussion",
    },
  ],
  trendingUniversities: [
    {
      name: "Rheinisch-Westfälische Technische Hochschule Aachen — Fakultät für Elektrotechnik",
      verdict: "go-for-it",
      reviews: 1000000,
    },
    {
      name: "U",
      verdict: null,
      reviews: 1,
    },
    {
      name: "BenachrichtigungseinstellungenUniversität",
      verdict: "top-pick",
      reviews: 1284,
    },
  ],
  universities: [
    {
      universityId: 10,
      title:
        "Rheinisch-Westfälische Technische Hochschule Aachen — Fakultät für Elektrotechnik & Informatik",
      description:
        "A 2,000-character realistic description: Students share detailed feedback across engineering, housing, dining, visa support, lab equipment, and co-op placement rates at https://example.com/workspaces/acme/projects/q3-launch/docs/9f8e7d6c5b4a?tab=comments&filter=unresolved — including literal markup like <script>alert(1)</script> &amp; **bold**.",
      country: "Germany",
      region: "North Rhine-Westphalia",
      address:
        "Templergraben 55, 52062 Aachen, North Rhine-Westphalia, Federal Republic of Germany — building-complex-and-international-student-office@northwind-industries-holdings.example.com",
      maps: null,
      imageUrl: null,
      websiteLink:
        "https://example.com/workspaces/acme/projects/q3-launch/docs/9f8e7d6c5b4a?tab=comments&filter=unresolved",
      linkedinLink: null,
      studentCount: "47,000+ students",
      tuitionTier: "$",
      tuitionRange: "~$600 – $1.2k / yr",
      featured: true,
      createdAt: now,
    },
    {
      universityId: 11,
      title: "J",
      description: null,
      country: "Singapore",
      region: "Central",
      address: "",
      maps: null,
      imageUrl: "https://images.unsplash.com/photo-broken-404-test",
      websiteLink: "https://example.org",
      linkedinLink: null,
      studentCount: null,
      tuitionTier: null,
      tuitionRange: null,
      featured: false,
      createdAt: now,
    },
    {
      universityId: 12,
      title: "جامعة الملك عبدالله للعلوم والتقنية — نور الهدى",
      description:
        "Đặng Thị Ngọc Hân & Seán O'Brien-Ó Súilleabháin note stacked diacritics and RTL text rendering side by side.",
      country: "Saudi Arabia",
      region: "Makkah",
      address: "Thuwal 23955, Saudi Arabia",
      maps: null,
      imageUrl: null,
      websiteLink: "https://example.test",
      linkedinLink: null,
      studentCount: "1,500+ students",
      tuitionTier: "$$$",
      tuitionRange: "~$20k – $30k / yr",
      featured: false,
      createdAt: now,
    },
  ],
  reviewsByUniversityId: {
    "10": [
      {
        id: 1001,
        verdict: "go-for-it",
        content: "Solid labs",
        votes: 1,
        created_at: now,
        updated_at: now,
        users: {
          email:
            "bartholomew.fitzgerald@northwind-industries-holdings.example.com",
        },
      },
    ],
    "11": [
      {
        id: 1002,
        verdict: "skip",
        content: "Short.",
        votes: -42,
        created_at: now,
        updated_at: now,
        users: { email: "a@b.test" },
      },
    ],
    "12": [],
  },
  suggestions: [
    {
      postId: 201,
      authId: "user_worst_1",
      universityId: 10,
      title:
        "Benachrichtigungseinstellungen & Paramètres de confidentialité et de sécurité across https://example.com/workspaces/acme/projects/q3-launch/docs/9f8e7d6c5b4a?tab=comments&filter=unresolved",
      content:
        "bartholomew.fitzgerald@northwind-industries-holdings.example.com reported that unbreakable URLs and 200-char titles (schema limit: varchar(200)) push action buttons off narrow 320px viewports. Also check literal strings: <script>alert(1)</script> &amp; **bold**.",
      isUpVote: true,
      upvotes: 1000000,
      downvotes: 1284,
      totalVotes: 998716,
      createdAt: new Date("2025-01-15T23:30:00Z"),
      updatedAt: new Date("2025-01-15T23:30:00Z"),
      user: {
        name: "👩🏽‍💻 Priya Aleksandra Wiśniewska-Kowalczyk",
        emailId:
          "bartholomew.fitzgerald@northwind-industries-holdings.example.com",
      },
      comments: Array.from({ length: 1 }, (_, i) => ({
        commentId: i + 1,
        authId: "u2",
        postId: 201,
        content: "Agreed",
        votes: 1,
        createdAt: now,
        updatedAt: now,
      })),
    },
    {
      postId: 202,
      authId: "user_other",
      universityId: 0,
      title: "J",
      content: "Đặng Thị Ngọc Hân — short suggestion with -42 votes.",
      isUpVote: false,
      upvotes: 0,
      downvotes: 42,
      totalVotes: -42,
      createdAt: new Date("2026-12-12T11:59:59Z"),
      updatedAt: new Date("2026-12-12T11:59:59Z"),
      user: { name: "🦊 Fox", emailId: "a@b.test" },
      comments: [],
    },
  ],
};

const emptyDataset: BreakUiDataset = {
  isAuthenticated: true,
  user: {
    id: "user_empty",
    name: "",
    email: "a@b.test",
    image: null,
  },
  recentActivity: [],
  trendingUniversities: [],
  universities: [],
  reviewsByUniversityId: {},
  suggestions: [],
};

const oneDataset: BreakUiDataset = {
  isAuthenticated: true,
  user: {
    id: "user_one",
    name: "Jo",
    email: "jo@example.com",
    image: null,
  },
  recentActivity: [
    {
      text: "Your review of MIT received 1 vote",
      time: "1d ago",
      type: "upvote",
    },
  ],
  trendingUniversities: [{ name: "MIT", verdict: "top-pick", reviews: 1 }],
  universities: [demoDataset.universities[0]],
  reviewsByUniversityId: {
    "1": [demoDataset.reviewsByUniversityId["1"][0]],
  },
  suggestions: [
    {
      ...demoDataset.suggestions[0],
      upvotes: 1,
      downvotes: 0,
      totalVotes: 1,
      comments: [
        {
          commentId: 1,
          authId: "u1",
          postId: 101,
          content: "One comment",
          votes: 1,
          createdAt: now,
          updatedAt: now,
        },
      ],
    },
  ],
};

const hugeDataset: BreakUiDataset = {
  isAuthenticated: true,
  user: demoDataset.user,
  recentActivity: Array.from({ length: 1000 }, (_, i) => ({
    text: `Activity row #${i + 1}: review upvoted across campus feed`,
    time: `${(i % 23) + 1}h ago`,
    type: `type-${i}`,
  })),
  trendingUniversities: Array.from({ length: 120 }, (_, i) => ({
    name: `University Campus ${i + 1}`,
    verdict: (["mixed", "go-for-it", "top-pick"] as const)[i % 3],
    reviews: 1000 + i * 7,
  })),
  universities: Array.from({ length: 60 }, (_, i) => ({
    ...demoDataset.universities[i % 2],
    universityId: i + 1,
    title: `Campus #${i + 1} — ${demoDataset.universities[i % 2].title}`,
  })),
  reviewsByUniversityId: Object.fromEntries(
    Array.from({ length: 60 }, (_, i) => [
      String(i + 1),
      demoDataset.reviewsByUniversityId["1"],
    ]),
  ),
  suggestions: Array.from({ length: 1000 }, (_, i) => ({
    ...demoDataset.suggestions[i % 2],
    postId: 1000 + i,
    title: `Suggestion #${i + 1}: ${demoDataset.suggestions[i % 2].title}`,
  })),
};

export const BREAK_UI_DATASETS: Record<BreakUiMode, BreakUiDataset> = {
  demo: demoDataset,
  worst: worstDataset,
  empty: emptyDataset,
  one: oneDataset,
  huge: hugeDataset,
};
