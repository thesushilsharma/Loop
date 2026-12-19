import { Suspense } from "react";
import { DashboardView } from "@/components/dashboard-view";
import { Skeleton } from "@/components/ui/skeleton";
import { getDashboardData } from "@/drizzle/queries/dashboard";
import { verifySession } from "@/lib/auth/session";

async function DashboardGate() {
  await verifySession();
  const data = await getDashboardData();

  return (
    <DashboardView
      stats={data.stats}
      overview={data.overview}
      topContributors={data.topContributors}
      recentActivity={data.recentActivity}
      universities={data.universities}
      savedUniversities={data.savedUniversities}
    />
  );
}

export default function Dashboard() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
          <Skeleton className="h-10 w-64" />
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {["k1", "k2", "k3", "k4"].map((key) => (
              <Skeleton key={key} className="h-24 w-full rounded-xl" />
            ))}
          </div>
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      }
    >
      <DashboardGate />
    </Suspense>
  );
}
