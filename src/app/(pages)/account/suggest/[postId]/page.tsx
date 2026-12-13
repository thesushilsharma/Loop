import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getSuggestionById } from "@/app/actions/suggestions";
import { SuggestionDetail } from "@/components/suggestion-detail";
import { Skeleton } from "@/components/ui/skeleton";
import { getCurrentUser, verifySession } from "@/lib/auth/session";
import type { SuggestionPost } from "@/lib/types/suggestions";

function parsePostId(rawPostId: string): number | null {
  const postId = Number.parseInt(rawPostId, 10);
  return Number.isInteger(postId) && postId > 0 ? postId : null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ postId: string }>;
}): Promise<Metadata> {
  const user = await getCurrentUser();
  if (!user) {
    return { title: "Suggestion | Loop" };
  }

  const { postId: rawPostId } = await params;
  const postId = parsePostId(rawPostId);
  if (!postId) return { title: "Suggestion Not Found | Loop" };

  const suggestion = await getSuggestionById(postId);

  if (!suggestion) {
    return {
      title: "Suggestion Not Found | Loop",
    };
  }

  return {
    title: `${suggestion.title} | Loop Suggestions`,
    description: suggestion.content.substring(0, 160),
  };
}

async function SuggestionContent({
  params,
}: {
  params: Promise<{ postId: string }>;
}) {
  await verifySession();
  const { postId: rawPostId } = await params;
  const postId = parsePostId(rawPostId);
  if (!postId) return notFound();

  const suggestion = await getSuggestionById(postId);
  if (!suggestion) return notFound();

  const suggestionWithIsUpVote = {
    ...suggestion,
    isUpVote: false,
  } as SuggestionPost;

  return (
    <SuggestionDetail
      postId={postId}
      initialSuggestion={suggestionWithIsUpVote}
    />
  );
}

export default function SuggestionPage({
  params,
}: {
  params: Promise<{ postId: string }>;
}) {
  return (
    <div className="container py-8">
      <Suspense
        fallback={
          <div className="flex flex-col gap-4">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-32 w-full" />
          </div>
        }
      >
        <SuggestionContent params={params} />
      </Suspense>
    </div>
  );
}
