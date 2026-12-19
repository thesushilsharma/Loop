import type { Metadata } from "next";
import { Suspense } from "react";
import { SuggestionForm } from "@/components/suggestion-form";
import { SuggestionList } from "@/components/suggestion-list";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { verifySession } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Suggestions | Loop",
  description: "View and submit suggestions for Loop",
};

async function SuggestionsContent() {
  await verifySession();

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold tracking-tight">Suggestions</h1>
        <p className="text-muted-foreground">
          Share your ideas and vote on suggestions from the community.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
        <div className="md:col-span-2">
          <SuggestionList />
        </div>

        <div className="flex flex-col gap-6">
          <SuggestionForm universityId={1} />

          <Card>
            <CardHeader>
              <CardTitle>Guidelines</CardTitle>
              <CardDescription>
                Help keep community suggestions actionable and respectful.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
                <li>• Be specific and clear about your suggestion</li>
                <li>• Check if a similar suggestion already exists</li>
                <li>• Be respectful and constructive</li>
                <li>• Upvote suggestions you support</li>
                <li>• Provide feedback on existing suggestions</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function SuggestionsPageSkeleton() {
  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-9 w-48" />
        <Skeleton className="h-5 w-96 max-w-full" />
      </div>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
        <div className="flex flex-col gap-4 md:col-span-2">
          <Skeleton className="h-14 w-full rounded-xl" />
          {["s1", "s2", "s3"].map((key) => (
            <Skeleton key={key} className="h-44 w-full rounded-xl" />
          ))}
        </div>

        <div className="flex flex-col gap-6">
          <Skeleton className="h-80 w-full rounded-xl" />
          <Skeleton className="h-56 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}

export default function SuggestionsPage() {
  return (
    <Suspense fallback={<SuggestionsPageSkeleton />}>
      <SuggestionsContent />
    </Suspense>
  );
}
