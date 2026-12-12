"use client";

import { useKindeBrowserClient } from "@kinde-oss/kinde-auth-nextjs";
import { formatDistanceToNow } from "date-fns";
import {
  AlertCircle,
  ChevronDown,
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
import { cn } from "@/lib/utils";

interface SuggestionListProps {
  universityId?: number;
  initialSuggestions?: SuggestionPost[];
}

export function SuggestionList({
  universityId,
  initialSuggestions = [],
}: SuggestionListProps) {
  const { suggestions, loading, error, voteSuggestion, deleteSuggestion } =
    useSuggestions(universityId);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [votingId, setVotingId] = useState<number | null>(null);
  const router = useRouter();
  const { user } = useKindeBrowserClient();

  const displaySuggestions =
    initialSuggestions.length > 0 ? initialSuggestions : suggestions;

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

  if (loading && initialSuggestions.length === 0) {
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

  if (error) {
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

  return (
    <div className="flex flex-col gap-4">
      {displaySuggestions.map((suggestion) => {
        const isAuthor = user?.id === suggestion.authId;
        const votes = suggestion.totalVotes || 0;

        return (
          <Card
            key={suggestion.postId}
            className="transition-all duration-200 hover:border-primary/40 hover:shadow-md"
          >
            <CardHeader>
              <div className="flex items-start justify-between gap-2">
                <Link
                  href={`/account/suggest/${suggestion.postId}`}
                  className="hover:underline"
                >
                  <CardTitle className="text-xl">{suggestion.title}</CardTitle>
                </Link>
                {isAuthor && (
                  <div className="flex items-center gap-1">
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
              <CardDescription>
                Posted by{" "}
                {suggestion.user?.name ||
                  suggestion.user?.emailId ||
                  "Anonymous"}{" "}
                •{" "}
                {formatDistanceToNow(new Date(suggestion.createdAt), {
                  addSuffix: true,
                })}
              </CardDescription>
            </CardHeader>

            <CardContent>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {suggestion.content.length > 200
                  ? `${suggestion.content.substring(0, 200)}...`
                  : suggestion.content}
              </p>
            </CardContent>

            <CardFooter className="justify-between gap-4">
              <div className="flex items-center gap-4">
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
                  className="flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-primary"
                >
                  <MessageSquare className="size-4" />
                  <span>{suggestion.comments?.length || 0} comments</span>
                </Link>
              </div>

              <Badge variant="outline">
                {suggestion.universityId ? "University" : "General"}
              </Badge>
            </CardFooter>
          </Card>
        );
      })}
    </div>
  );
}
