import type { Metadata } from "next";
import { Suspense } from "react";
import { LeaderboardView } from "@/components/leaderboard-view";
import { Skeleton } from "@/components/ui/skeleton";
import { getLeaderboardContributors } from "@/drizzle/queries/leaderboard";
import { verifySession } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Leaderboard | Loop",
  description:
    "Top student contributors across Loop reviews, suggestions, and discussions.",
};

async function LeaderboardContent() {
  const user = await verifySession();
  const contributors = await getLeaderboardContributors();

  return (
    <LeaderboardView contributors={contributors} currentUserId={user.id} />
  );
}

export default function LeaderboardPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      }
    >
      <LeaderboardContent />
    </Suspense>
  );
}
