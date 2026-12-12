import {
  type DashboardActivityItem,
  type DashboardUniversityItem,
  DashboardView,
} from "@/components/dashboard-view";

const recentActivity: DashboardActivityItem[] = [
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
    time: "2h ago",
    type: "discussion",
  },
  {
    text: "Sarah commented on your review",
    time: "2h ago",
    type: "comment",
  },
  {
    text: "New reply to your Stanford discussion thread",
    time: "5h ago",
    type: "reply",
  },
  {
    text: "Your question about Harvard received 3 answers",
    time: "1d ago",
    type: "answer",
  },
];

const universities: DashboardUniversityItem[] = [
  { name: "Harvard", rating: 4.8, reviews: 1250 },
  { name: "MIT", rating: 4.9, reviews: 980 },
  { name: "Stanford", rating: 4.7, reviews: 890 },
  { name: "Oxford", rating: 4.6, reviews: 760 },
  { name: "Cambridge", rating: 4.7, reviews: 850 },
  { name: "Yale", rating: 4.5, reviews: 720 },
];

export default function Dashboard() {
  return (
    <DashboardView
      recentActivity={recentActivity}
      universities={universities}
    />
  );
}
