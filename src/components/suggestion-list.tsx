"use client";

import { useKindeBrowserClient } from "@kinde-oss/kinde-auth-nextjs";
import {
  AlertCircle,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Edit,
  Lightbulb,
  MessageSquare,
  Trash,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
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
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { useSuggestions } from "@/hooks/useSuggestions";
import type { SuggestionPost } from "@/lib/types/suggestions";
import {
  cn,
  formatCount,
  formatCountLabel,
  formatSafeDate,
  formatSafeRelativeTime,
} from "@/lib/utils";

const PAGE_SIZE = 20;

interface SuggestionListProps {
  universityId?: number;
  initialSuggestions?: SuggestionPost[];
}

export function SuggestionList({
  universityId,
  initialSuggestions,
}: SuggestionListProps) {
  const hasInitial = initialSuggestions !== undefined;
  const { suggestions, loading, error, voteSuggestion, deleteSuggestion } =
    useSuggestions(universityId, { enabled: !hasInitial });
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [votingId, setVotingId] = useState<number | null>(null);
  const [page, setPage] = useState(1);
  const router = useRouter();
  const { user } = useKindeBrowserClient();

  const displaySuggestions = hasInitial ? initialSuggestions : suggestions;

  const handleVote = async (postId: number, isUpvote: boolean) => {
    setVotingId(postId);

    const formData = new FormData();
    formData.append("postId", postId.toString());
    formData.append("isUpvote", isUpvote.toString());

    await voteSuggestion(formData);
    setVotingId(null);
  };

  const handleDelete = async (postId: number) => {
    if (!confirm("Are you sure you want to delete this suggestion?")) return;

    setDeletingId(postId);

    const formData = new FormData();
    formData.append("postId", postId.toString());

    await deleteSuggestion(formData);
    setDeletingId(null);
  };

  if (loading && !hasInitial) {
    return (
      <div className="flex flex-col gap-4">
        {["a", "b", "c"].map((key) => (
          <Card key={`s-list-${key}`}>
            <CardHeader>
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-1/3" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-20 w-full" />
            </CardContent>
            <CardFooter>
              <Skeleton className="h-8 w-full" />
            </CardFooter>
          </Card>
        ))}
      </div>
    );
  }

  if (error && !hasInitial) {
    return (
      <Alert variant="destructive">
        <AlertCircle />
        <AlertTitle>Error loading suggestions</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  if (displaySuggestions.length === 0) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Lightbulb />
          </EmptyMedia>
          <EmptyTitle>No suggestions yet</EmptyTitle>
          <EmptyDescription>
            Be the first to share an idea for improving the platform.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  const totalItems = displaySuggestions.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;
  const visibleSuggestions = displaySuggestions.slice(
    startIdx,
    startIdx + PAGE_SIZE,
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        {visibleSuggestions.map((suggestion) => {
          const isAuthor = user?.id === suggestion.authId;
          const votes = suggestion.totalVotes || 0;
          const authorDisplay =
            suggestion.user?.name?.trim() ||
            suggestion.user?.emailId?.trim() ||
            "Anonymous";

          return (
            <Card
              key={suggestion.postId}
              className="transition-all duration-200 hover:border-primary/40 hover:shadow-md"
            >
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <Link
                    href={`/account/suggest/${suggestion.postId}`}
                    className="min-w-0 flex-1 hover:underline"
                  >
                    <CardTitle
                      dir="auto"
                      className="text-xl leading-snug wrap-anywhere"
                    >
                      {suggestion.title}
                    </CardTitle>
                  </Link>
                  {isAuthor && (
                    <div className="flex shrink-0 items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label="Edit suggestion"
                        onClick={() =>
                          router.push(
                            `/account/suggest/${suggestion.postId}/edit`,
                          )
                        }
                      >
                        <Edit />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label="Delete suggestion"
                        onClick={() => handleDelete(suggestion.postId)}
                        disabled={deletingId === suggestion.postId}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash />
                      </Button>
                    </div>
                  )}
                </div>
                <CardDescription dir="auto" className="min-w-0 wrap-anywhere">
                  Posted by {authorDisplay} •{" "}
                  <span title={formatSafeDate(suggestion.createdAt)}>
                    {formatSafeRelativeTime(suggestion.createdAt)}
                  </span>
                </CardDescription>
              </CardHeader>

              <CardContent>
                <p
                  dir="auto"
                  className="text-sm leading-relaxed text-muted-foreground wrap-anywhere"
                >
                  {suggestion.content.length > 200
                    ? `${suggestion.content.substring(0, 200)}...`
                    : suggestion.content}
                </p>
              </CardContent>

              <CardFooter className="flex-wrap justify-between gap-4">
                <div className="flex flex-wrap items-center gap-4">
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Upvote suggestion"
                      onClick={() => handleVote(suggestion.postId, true)}
                      disabled={votingId === suggestion.postId}
                      className={cn(
                        "text-muted-foreground hover:text-success",
                        suggestion.isUpVote && "text-success",
                      )}
                    >
                      <ChevronUp />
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
                      onClick={() => handleVote(suggestion.postId, false)}
                      disabled={votingId === suggestion.postId}
                      className={cn(
                        "text-muted-foreground hover:text-destructive",
                        suggestion.isUpVote === false && "text-destructive",
                      )}
                    >
                      <ChevronDown />
                    </Button>
                  </div>

                  <Link
                    href={`/account/suggest/${suggestion.postId}`}
                    className="flex items-center gap-1.5 text-sm text-muted-foreground tabular-nums transition-colors hover:text-primary"
                  >
                    <MessageSquare className="size-4 shrink-0" />
                    <span>
                      {formatCountLabel(
                        suggestion.comments?.length || 0,
                        "comment",
                        "comments",
                        true,
                      )}
                    </span>
                  </Link>
                </div>

                <Badge variant="outline" className="shrink-0">
                  {suggestion.universityId ? "University" : "General"}
                </Badge>
              </CardFooter>
            </Card>
          );
        })}
      </div>

      {totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-4 border-t pt-4">
          <p className="text-sm text-muted-foreground tabular-nums">
            Showing {formatCount(startIdx + 1)}–
            {formatCount(Math.min(startIdx + PAGE_SIZE, totalItems))} of{" "}
            {formatCount(totalItems)}
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={safePage <= 1}
            >
              <ChevronLeft data-icon="inline-start" />
              Previous
            </Button>
            <span className="text-sm text-muted-foreground tabular-nums">
              {safePage} / {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage >= totalPages}
            >
              Next
              <ChevronRight data-icon="inline-end" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
