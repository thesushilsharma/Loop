"use client";

import {
  AlertCircle,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Edit,
  Lightbulb,
  MessageSquare,
  Search,
  TrendingUp,
  X,
} from "lucide-react";
import Link from "next/link";
import { throttle, useQueryStates } from "nuqs";
import { useRef, useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Skeleton } from "@/components/ui/skeleton";
import { useSuggestions } from "@/hooks/useSuggestions";
import { authClient } from "@/lib/auth/client";
import { suggestionSearchParams } from "@/lib/search-params";
import type { SuggestionPost } from "@/lib/types/suggestions";
import {
  cn,
  formatCount,
  formatCountLabel,
  formatSafeDate,
  formatSafeRelativeTime,
  getInitials,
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
  const inputRef = useRef<HTMLInputElement>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [votingId, setVotingId] = useState<number | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [{ q: searchQuery, sort: sortBy, page }, setSuggestionSearch] =
    useQueryStates(suggestionSearchParams);
  const { data: session } = authClient.useSession();
  const user = session?.user ?? null;

  const displaySuggestions = hasInitial ? initialSuggestions : suggestions;

  const handleVote = async (postId: number, isUpvote: boolean) => {
    setVotingId(postId);
    setActionError(null);

    const formData = new FormData();
    formData.append("postId", postId.toString());
    formData.append("isUpvote", isUpvote.toString());

    const result = await voteSuggestion(formData);
    if (result?.error) {
      setActionError(result.error);
    }
    setVotingId(null);
  };

  const handleDelete = async (postId: number) => {
    setDeletingId(postId);
    setActionError(null);

    const formData = new FormData();
    formData.append("postId", postId.toString());

    const result = await deleteSuggestion(formData);
    if (result?.error) {
      setActionError(result.error);
    }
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
      <Alert variant="destructive" aria-live="polite">
        <AlertCircle aria-hidden="true" />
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
            <Lightbulb aria-hidden="true" />
          </EmptyMedia>
          <EmptyTitle>No suggestions yet</EmptyTitle>
          <EmptyDescription>
            Be the first to share an idea for improving the platform.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredSuggestions = displaySuggestions
    .filter((suggestion) => {
      if (!normalizedQuery) return true;
      const authorText =
        suggestion.user?.name?.trim() || suggestion.user?.emailId?.trim() || "";
      return (
        suggestion.title.toLowerCase().includes(normalizedQuery) ||
        suggestion.content.toLowerCase().includes(normalizedQuery) ||
        authorText.toLowerCase().includes(normalizedQuery)
      );
    })
    .sort((a, b) => {
      if (sortBy === "top") {
        return (b.totalVotes || 0) - (a.totalVotes || 0);
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

  const totalItems = filteredSuggestions.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;
  const visibleSuggestions = filteredSuggestions.slice(
    startIdx,
    startIdx + PAGE_SIZE,
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <InputGroup className="flex-1 bg-card transition-[border-color,box-shadow] duration-150 ease-out">
          <InputGroupAddon>
            <Search
              aria-hidden="true"
              className="transition-colors duration-150 ease-out group-focus-within/input-group:text-primary"
            />
          </InputGroupAddon>
          <InputGroupInput
            ref={inputRef}
            type="search"
            value={searchQuery}
            onChange={(e) => {
              const nextValue = e.target.value;
              void setSuggestionSearch(
                { q: nextValue || null, page: null },
                { limitUrlUpdates: throttle(150) },
              );
            }}
            placeholder="Search suggestions or topics…"
            aria-label="Search suggestions"
            autoComplete="off"
            className="[&::-webkit-search-cancel-button]:hidden"
          />
          <InputGroupAddon align="inline-end">
            <InputGroupButton
              type="button"
              size="icon-xs"
              aria-label="Clear search"
              aria-hidden={!searchQuery}
              tabIndex={searchQuery ? 0 : -1}
              onClick={() => {
                void setSuggestionSearch({ q: null, page: null });
                inputRef.current?.focus();
              }}
              className={cn(
                "transition-[opacity,transform,background-color] duration-150 ease-out",
                searchQuery
                  ? "scale-100 opacity-100"
                  : "pointer-events-none scale-95 opacity-0",
              )}
            >
              <X aria-hidden="true" />
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
        <div className="flex shrink-0 items-center gap-2">
          <Button
            type="button"
            variant={sortBy === "latest" ? "default" : "outline"}
            size="sm"
            onClick={() => void setSuggestionSearch({ sort: null, page: null })}
          >
            <Clock data-icon="inline-start" aria-hidden="true" />
            Latest
          </Button>
          <Button
            type="button"
            variant={sortBy === "top" ? "default" : "outline"}
            size="sm"
            onClick={() =>
              void setSuggestionSearch({ sort: "top", page: null })
            }
          >
            <TrendingUp data-icon="inline-start" aria-hidden="true" />
            Top Voted
          </Button>
        </div>
      </div>

      {visibleSuggestions.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Search aria-hidden="true" />
            </EmptyMedia>
            <EmptyTitle>No matching suggestions</EmptyTitle>
            <EmptyDescription>
              Try a different keyword or clear the active filter.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                void setSuggestionSearch({ q: null, page: null });
                inputRef.current?.focus();
              }}
            >
              Clear search
            </Button>
          </EmptyContent>
        </Empty>
      ) : null}
      {actionError && (
        <Alert variant="destructive" aria-live="polite">
          <AlertCircle aria-hidden="true" />
          <AlertDescription>{actionError}</AlertDescription>
        </Alert>
      )}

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
              className="transition-[border-color,box-shadow] duration-150 [content-visibility:auto] [contain-intrinsic-size:auto_220px] hover:border-primary/40 hover:shadow-md"
            >
              <CardHeader>
                <div className="flex items-start gap-3">
                  <Avatar className="mt-0.5 shrink-0">
                    <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                      {getInitials(
                        suggestion.user?.name,
                        undefined,
                        authorDisplay,
                      )}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/account/suggest/${suggestion.postId}`}
                        className="min-w-0 flex-1 hover:underline"
                      >
                        <CardTitle
                          dir="auto"
                          className="text-balance text-xl leading-snug wrap-anywhere"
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
                            render={
                              <Link
                                href={`/account/suggest/${suggestion.postId}/edit`}
                              />
                            }
                            nativeButton={false}
                          >
                            <Edit aria-hidden="true" />
                          </Button>
                          <ConfirmDeleteButton
                            label="Delete suggestion"
                            onConfirm={() => handleDelete(suggestion.postId)}
                            disabled={deletingId === suggestion.postId}
                          />
                        </div>
                      )}
                    </div>
                    <CardDescription
                      dir="auto"
                      className="mt-1 min-w-0 wrap-anywhere"
                    >
                      Posted by {authorDisplay} •{" "}
                      <span title={formatSafeDate(suggestion.createdAt)}>
                        {formatSafeRelativeTime(suggestion.createdAt)}
                      </span>
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>

              <CardContent>
                <p
                  dir="auto"
                  className="text-pretty text-sm leading-relaxed text-muted-foreground wrap-anywhere"
                >
                  {suggestion.content.length > 200
                    ? `${suggestion.content.substring(0, 200)}…`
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
                      onClick={() => handleVote(suggestion.postId, false)}
                      disabled={votingId === suggestion.postId}
                      className={cn(
                        "text-muted-foreground hover:text-destructive",
                        suggestion.isUpVote === false && "text-destructive",
                      )}
                    >
                      <ChevronDown aria-hidden="true" />
                    </Button>
                  </div>

                  <Link
                    href={`/account/suggest/${suggestion.postId}`}
                    className="flex items-center gap-1.5 text-sm text-muted-foreground tabular-nums transition-colors hover:text-primary"
                  >
                    <MessageSquare
                      className="size-4 shrink-0"
                      aria-hidden="true"
                    />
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
              onClick={() =>
                void setSuggestionSearch({
                  page: safePage <= 2 ? null : safePage - 1,
                })
              }
              disabled={safePage <= 1}
            >
              <ChevronLeft data-icon="inline-start" aria-hidden="true" />
              Previous
            </Button>
            <span className="text-sm text-muted-foreground tabular-nums">
              {safePage} / {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                void setSuggestionSearch({
                  page: Math.min(totalPages, safePage + 1),
                })
              }
              disabled={safePage >= totalPages}
            >
              Next
              <ChevronRight data-icon="inline-end" aria-hidden="true" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
