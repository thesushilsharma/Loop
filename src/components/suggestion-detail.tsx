"use client";

import { useKindeBrowserClient } from "@kinde-oss/kinde-auth-nextjs";
import { formatDistanceToNow } from "date-fns";
import {
  AlertCircle,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Edit,
  Trash,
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
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { useSuggestion } from "@/hooks/useSuggestions";
import type { SuggestionPost } from "@/lib/types/suggestions";
import { cn } from "@/lib/utils";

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
  const router = useRouter();
  const { user } = useKindeBrowserClient();

  const displaySuggestion = initialSuggestion || suggestion;
  const isAuthor = user?.id === displaySuggestion?.authId;

  const handleVote = async (isUpvote: boolean) => {
    if (!displaySuggestion) return;

    setIsVoting(true);

    const formData = new FormData();
    formData.append("postId", displaySuggestion.postId.toString());
    formData.append("isUpvote", isUpvote.toString());

    await voteSuggestion(formData);
    setIsVoting(false);
  };

  const handleDelete = async () => {
    if (!displaySuggestion) return;
    if (!confirm("Are you sure you want to delete this suggestion?")) return;

    setIsDeleting(true);

    const formData = new FormData();
    formData.append("postId", displaySuggestion.postId.toString());

    const result = await deleteSuggestion(formData);
    if (result.success) {
      router.push("/account/suggest");
    } else {
      setIsDeleting(false);
      alert(result.error || "Failed to delete suggestion");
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
      <Alert variant="destructive">
        <AlertCircle />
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
            <ArrowLeft data-icon="inline-start" />
            Back to Suggestions
          </Button>
        </EmptyContent>
      </Empty>
    );
  }

  const votes = displaySuggestion.totalVotes || 0;

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-8">
      <div>
        <Button
          variant="ghost"
          size="sm"
          render={<Link href="/account/suggest" />}
          nativeButton={false}
        >
          <ArrowLeft data-icon="inline-start" />
          Back to Suggestions
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-start justify-between gap-2">
            <CardTitle className="text-2xl">
              {displaySuggestion.title}
            </CardTitle>
            {isAuthor && (
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Edit suggestion"
                  onClick={() =>
                    router.push(
                      `/account/suggest/${displaySuggestion.postId}/edit`,
                    )
                  }
                >
                  <Edit />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Delete suggestion"
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="text-destructive hover:text-destructive"
                >
                  <Trash />
                </Button>
              </div>
            )}
          </div>
          <CardDescription>
            Posted by{" "}
            {displaySuggestion.user?.name ||
              displaySuggestion.user?.emailId ||
              "Anonymous"}{" "}
            •{" "}
            {formatDistanceToNow(new Date(displaySuggestion.createdAt), {
              addSuffix: true,
            })}
          </CardDescription>
        </CardHeader>

        <CardContent>
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground">
            {displaySuggestion.content}
          </p>
        </CardContent>

        <CardFooter className="justify-between gap-4">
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
                <ChevronUp />
              </Button>
              <span
                className={cn(
                  "min-w-6 text-center text-sm font-medium",
                  votes > 0
                    ? "text-success"
                    : votes < 0
                      ? "text-destructive"
                      : "text-foreground",
                )}
              >
                {votes}
              </span>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Downvote suggestion"
                onClick={() => handleVote(false)}
                disabled={isVoting}
                className="text-muted-foreground hover:text-destructive"
              >
                <ChevronDown />
              </Button>
            </div>

            <div className="text-sm text-muted-foreground">
              <span className="font-medium text-foreground">
                {displaySuggestion.upvotes || 0}
              </span>{" "}
              upvotes •{" "}
              <span className="font-medium text-foreground">
                {displaySuggestion.downvotes || 0}
              </span>{" "}
              downvotes
            </div>
          </div>

          <Badge variant="outline">
            {displaySuggestion.universityId ? "University" : "General"}
          </Badge>
        </CardFooter>
      </Card>

      <SuggestionComments postId={postId} />
    </div>
  );
}
