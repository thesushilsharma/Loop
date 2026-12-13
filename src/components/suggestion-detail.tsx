"use client";

import {
  AlertCircle,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Edit,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { SuggestionComments } from "@/components/suggestion-comments";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ConfirmDeleteButton } from "@/components/ui/confirm-delete-button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { useSuggestion } from "@/hooks/useSuggestions";
import { authClient } from "@/lib/auth/client";
import type { SuggestionPost } from "@/lib/types/suggestions";
import {
  cn,
  formatCount,
  formatCountLabel,
  formatSafeDate,
  formatSafeRelativeTime,
} from "@/lib/utils";

interface SuggestionDetailProps {
  postId: number;
  initialSuggestion?: SuggestionPost;
}

export function SuggestionDetail({
  postId,
  initialSuggestion,
}: SuggestionDetailProps) {
  const { suggestion, loading, error, voteSuggestion, deleteSuggestion } =
    useSuggestion(postId);
  const [isVoting, setIsVoting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const user = session?.user ?? null;

  const displaySuggestion = initialSuggestion || suggestion;
  const isAuthor = user?.id === displaySuggestion?.authId;

  const handleVote = async (isUpvote: boolean) => {
    if (!displaySuggestion) return;

    setIsVoting(true);
    setActionError(null);

    const formData = new FormData();
    formData.append("postId", displaySuggestion.postId.toString());
    formData.append("isUpvote", isUpvote.toString());

    const result = await voteSuggestion(formData);
    if (result?.error) {
      setActionError(result.error);
    }
    setIsVoting(false);
  };

  const handleDelete = async () => {
    if (!displaySuggestion) return;

    setIsDeleting(true);
    setActionError(null);

    const formData = new FormData();
    formData.append("postId", displaySuggestion.postId.toString());

    const result = await deleteSuggestion(formData);
    if (result.success) {
      router.push("/account/suggest");
    } else {
      setIsDeleting(false);
      setActionError(result.error || "Failed to delete suggestion");
    }
  };

  if (loading && !initialSuggestion) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-32 w-full" />
        </CardContent>
        <CardFooter>
          <Skeleton className="h-8 w-full" />
        </CardFooter>
      </Card>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive" aria-live="polite">
        <AlertCircle aria-hidden="true" />
        <AlertTitle>Error loading suggestion</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  if (!displaySuggestion) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyTitle>Suggestion not found</EmptyTitle>
          <EmptyDescription>
            This suggestion may have been removed.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button
            render={<Link href="/account/suggest" />}
            nativeButton={false}
          >
            <ArrowLeft data-icon="inline-start" aria-hidden="true" />
            Back to Suggestions
          </Button>
        </EmptyContent>
      </Empty>
    );
  }

  const votes = displaySuggestion.totalVotes || 0;
  const authorDisplay =
    displaySuggestion.user?.name?.trim() ||
    displaySuggestion.user?.emailId?.trim() ||
    "Anonymous";

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-8">
      <div>
        <Button
          variant="ghost"
          size="sm"
          render={<Link href="/account/suggest" />}
          nativeButton={false}
        >
          <ArrowLeft data-icon="inline-start" aria-hidden="true" />
          Back to Suggestions
        </Button>
      </div>

      {actionError && (
        <Alert variant="destructive" aria-live="polite">
          <AlertCircle aria-hidden="true" />
          <AlertDescription>{actionError}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <div className="flex items-start justify-between gap-2">
            <CardTitle
              dir="auto"
              className="min-w-0 flex-1 text-balance text-2xl leading-snug wrap-anywhere"
            >
              {displaySuggestion.title}
            </CardTitle>
            {isAuthor && (
              <div className="flex shrink-0 items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Edit suggestion"
                  render={
                    <Link
                      href={`/account/suggest/${displaySuggestion.postId}/edit`}
                    />
                  }
                  nativeButton={false}
                >
                  <Edit aria-hidden="true" />
                </Button>
                <ConfirmDeleteButton
                  label="Delete suggestion"
                  onConfirm={handleDelete}
                  disabled={isDeleting}
                />
              </div>
            )}
          </div>
          <CardDescription dir="auto" className="min-w-0 wrap-anywhere">
            Posted by {authorDisplay} •{" "}
            <span title={formatSafeDate(displaySuggestion.createdAt)}>
              {formatSafeRelativeTime(displaySuggestion.createdAt)}
            </span>
          </CardDescription>
        </CardHeader>

        <CardContent>
          <p
            dir="auto"
            className="whitespace-pre-wrap text-pretty text-sm leading-relaxed text-foreground wrap-anywhere"
          >
            {displaySuggestion.content}
          </p>
        </CardContent>

        <CardFooter className="flex-wrap justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Upvote suggestion"
                onClick={() => handleVote(true)}
                disabled={isVoting}
                className="text-muted-foreground hover:text-success"
              >
                <ChevronUp aria-hidden="true" />
              </Button>
              <span
                title={formatCount(votes)}
                className={cn(
                  "min-w-6 text-center text-sm font-medium tabular-nums",
                  votes > 0
                    ? "text-success"
                    : votes < 0
                      ? "text-destructive"
                      : "text-foreground",
                )}
              >
                {formatCount(votes, true)}
              </span>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Downvote suggestion"
                onClick={() => handleVote(false)}
                disabled={isVoting}
                className="text-muted-foreground hover:text-destructive"
              >
                <ChevronDown aria-hidden="true" />
              </Button>
            </div>

            <div className="text-sm text-muted-foreground tabular-nums">
              {formatCountLabel(
                displaySuggestion.upvotes || 0,
                "upvote",
                "upvotes",
                true,
              )}{" "}
              •{" "}
              {formatCountLabel(
                displaySuggestion.downvotes || 0,
                "downvote",
                "downvotes",
                true,
              )}
            </div>
          </div>

          <Badge variant="outline" className="shrink-0">
            {displaySuggestion.universityId ? "University" : "General"}
          </Badge>
        </CardFooter>
      </Card>

      <SuggestionComments postId={postId} />
    </div>
  );
}
