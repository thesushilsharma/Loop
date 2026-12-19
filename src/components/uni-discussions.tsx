"use client";

import { useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  ArrowUp,
  CheckCircle2,
  ChevronDown,
  MessageSquare,
} from "lucide-react";
import { useQueryStates } from "nuqs";
import { useMemo, useState } from "react";
import {
  deleteDiscussion,
  toggleDiscussionVote,
} from "@/app/actions/postDiscussion";
import type { UniversityDiscussionItem } from "@/app/actions/posts.actions";
import { DiscussionThreadReplies } from "@/components/discussion-thread-replies";
import { TopicChipSelector } from "@/components/topic-chip-selector";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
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
import { Skeleton } from "@/components/ui/skeleton";
import { useDiscussions } from "@/hooks/useDiscussions";
import { CAMPUS_TOPIC_MAP, type CampusTopicId } from "@/lib/campus-topics";
import {
  type DiscussionSortOption,
  discussionSearchParams,
} from "@/lib/search-params";
import { cn, formatCountLabel, formatSafeDate, getInitials } from "@/lib/utils";
import { PostForm } from "./post-form";

const DISCUSSION_SORT_LABELS: ReadonlyArray<{
  id: DiscussionSortOption;
  label: string;
}> = [
  { id: "recent", label: "Newest" },
  { id: "top", label: "Most Voted" },
];

export function Discussions({ universityId }: { universityId: string }) {
  const queryClient = useQueryClient();
  const { data: posts, isLoading, isError } = useDiscussions(universityId);
  const [{ discussionSort, discussionTopic }, setDiscussionQuery] =
    useQueryStates(discussionSearchParams);
  const [expandedPostIds, setExpandedPostIds] = useState<number[]>([]);
  const [votingPostId, setVotingPostId] = useState<number | null>(null);
  const [deletingPostId, setDeletingPostId] = useState<number | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const sortedPosts = useMemo(() => {
    if (!posts) return [];
    const filtered = discussionTopic
      ? posts.filter((post) => post.topic === discussionTopic)
      : posts;
    if (discussionSort === "top") {
      return [...filtered].sort(
        (a, b) => b.vote_count - a.vote_count || b.id - a.id,
      );
    }
    return filtered;
  }, [posts, discussionTopic, discussionSort]);

  const activeTopicConfig = discussionTopic
    ? CAMPUS_TOPIC_MAP[discussionTopic as CampusTopicId]
    : null;

  const toggleExpanded = (postId: number) => {
    setExpandedPostIds((prev) =>
      prev.includes(postId)
        ? prev.filter((id) => id !== postId)
        : [...prev, postId],
    );
  };

  const handleToggleVote = async (postId: number) => {
    if (votingPostId === postId) return;
    setActionError(null);
    setVotingPostId(postId);

    const queryKey = ["discussions", universityId];
    const previous =
      queryClient.getQueryData<UniversityDiscussionItem[]>(queryKey);

    queryClient.setQueryData<UniversityDiscussionItem[]>(queryKey, (current) =>
      current?.map((item) => {
        if (item.id !== postId) return item;
        const nextVoted = !item.hasUpvoted;
        return {
          ...item,
          hasUpvoted: nextVoted,
          vote_count: nextVoted ? item.vote_count + 1 : item.vote_count - 1,
        };
      }),
    );

    try {
      const result = await toggleDiscussionVote(postId);
      if (!result.success) {
        if (previous) {
          queryClient.setQueryData(queryKey, previous);
        }
        setActionError(result.error ?? "Failed to update vote.");
        return;
      }

      await queryClient.invalidateQueries({ queryKey });
    } catch {
      if (previous) {
        queryClient.setQueryData(queryKey, previous);
      }
      setActionError("Failed to update vote.");
    } finally {
      setVotingPostId(null);
    }
  };

  const handleDeletePost = async (postId: number) => {
    setActionError(null);
    setDeletingPostId(postId);

    try {
      const result = await deleteDiscussion(postId);
      if (!result.success) {
        setActionError(result.error ?? "Failed to delete discussion.");
        return;
      }

      setExpandedPostIds((prev) => prev.filter((id) => id !== postId));
      await queryClient.invalidateQueries({
        queryKey: ["discussions", universityId],
      });
    } catch {
      setActionError("Failed to delete discussion.");
    } finally {
      setDeletingPostId(null);
    }
  };

  return (
    <div className="flex flex-col gap-8">
      <PostForm universityId={universityId} />

      <div className="flex flex-col gap-4">
        {!isLoading && !isError && posts && posts.length > 0 && (
          <div className="flex flex-col gap-3">
            <div className="flex min-h-9 flex-wrap items-center justify-between gap-3">
              <span className="text-sm font-medium text-foreground tabular-nums">
                {formatCountLabel(sortedPosts.length, "discussion")}
              </span>

              <fieldset
                aria-label="Sort discussions"
                className="m-0 inline-flex items-center gap-1 rounded-full border border-border/80 bg-muted/40 p-1"
              >
                {DISCUSSION_SORT_LABELS.map((option) => {
                  const isSelected = discussionSort === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() =>
                        void setDiscussionQuery({ discussionSort: option.id })
                      }
                      className={cn(
                        "cursor-pointer rounded-full px-3 py-1 text-xs font-medium whitespace-nowrap transition-[color,background-color,box-shadow,transform] duration-150 ease-out outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97]",
                        isSelected
                          ? "bg-background text-foreground shadow-xs"
                          : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </fieldset>
            </div>

            <TopicChipSelector
              showAllOption
              label="Filter discussions by topic"
              selectedTopic={discussionTopic}
              onSelectTopic={(topic) =>
                void setDiscussionQuery({ discussionTopic: topic })
              }
            />
          </div>
        )}

        {actionError && (
          <Alert variant="destructive" aria-live="polite">
            <AlertCircle aria-hidden="true" />
            <AlertTitle>Action failed</AlertTitle>
            <AlertDescription>{actionError}</AlertDescription>
          </Alert>
        )}

        {isLoading && <Skeleton className="h-[195px] w-full rounded-xl" />}

        {isError && (
          <Alert variant="destructive">
            <AlertCircle aria-hidden="true" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>
              Failed to load discussions. Please try again later.
            </AlertDescription>
          </Alert>
        )}

        {!isLoading && !isError && posts?.length === 0 && (
          <Empty className="bg-card/50">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <MessageSquare aria-hidden="true" />
              </EmptyMedia>
              <EmptyTitle>No discussions yet</EmptyTitle>
              <EmptyDescription>
                Start a new discussion to ask questions or connect with peers.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}

        {!isLoading &&
          !isError &&
          posts &&
          posts.length > 0 &&
          sortedPosts.length === 0 &&
          activeTopicConfig && (
            <Empty className="bg-card/50">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <MessageSquare aria-hidden="true" />
                </EmptyMedia>
                <EmptyTitle>
                  No {activeTopicConfig.label} discussions yet
                </EmptyTitle>
                <EmptyDescription>
                  No threads have been tagged under {activeTopicConfig.label}.
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    void setDiscussionQuery({ discussionTopic: null })
                  }
                >
                  Show all topics
                </Button>
              </EmptyContent>
            </Empty>
          )}

        {!isLoading &&
          !isError &&
          sortedPosts.map((post) => {
            const authorHandle =
              post.users.email?.split("@")[0]?.trim() || "student";
            const isExpanded = expandedPostIds.includes(post.id);
            const topicConfig = post.topic
              ? CAMPUS_TOPIC_MAP[post.topic]
              : null;

            return (
              <Card
                key={post.id}
                className="overflow-hidden transition-[border-color,box-shadow] duration-150 ease-out hover:border-primary/35 hover:shadow-sm"
              >
                <CardHeader className="gap-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <Avatar className="size-7 shrink-0">
                        <AvatarFallback className="bg-primary/10 text-[11px] font-semibold text-primary">
                          {getInitials(undefined, undefined, authorHandle)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex min-w-0 flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                        <span
                          dir="auto"
                          className="min-w-0 truncate font-medium text-foreground"
                        >
                          @{authorHandle}
                        </span>
                        {post.isVerifiedStudent && (
                          <Badge
                            variant="secondary"
                            className="gap-1 px-1.5 py-0 text-[10px] font-medium"
                          >
                            <CheckCircle2
                              className="size-2.5 text-success"
                              aria-hidden="true"
                            />
                            Verified Campus
                          </Badge>
                        )}
                        <span aria-hidden="true">·</span>
                        <span>{formatSafeDate(post.created_at)}</span>
                      </div>
                    </div>

                    {topicConfig && (
                      <button
                        type="button"
                        onClick={() =>
                          void setDiscussionQuery({
                            discussionTopic:
                              discussionTopic === topicConfig.id
                                ? null
                                : topicConfig.id,
                          })
                        }
                        className="cursor-pointer rounded-full border border-border/80 bg-secondary/70 px-2.5 py-0.5 text-[11px] font-medium text-secondary-foreground transition-colors hover:bg-secondary"
                      >
                        {topicConfig.label}
                      </button>
                    )}
                  </div>
                  <CardTitle
                    dir="auto"
                    className="text-base leading-snug wrap-anywhere"
                  >
                    {post.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p
                    dir="auto"
                    className="text-sm leading-relaxed text-muted-foreground wrap-anywhere"
                  >
                    {post.content}
                  </p>
                </CardContent>
                <CardFooter className="flex flex-wrap items-center justify-between gap-3 border-t pt-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      variant={post.hasUpvoted ? "secondary" : "ghost"}
                      size="sm"
                      disabled={
                        votingPostId === post.id || deletingPostId === post.id
                      }
                      aria-pressed={post.hasUpvoted}
                      onClick={() => void handleToggleVote(post.id)}
                      className={cn(
                        "h-8 rounded-full px-3 text-xs tabular-nums",
                        post.hasUpvoted
                          ? "text-primary"
                          : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      <ArrowUp className="size-3.5" aria-hidden="true" />
                      <span>Upvote</span>
                      <span className="text-muted-foreground">
                        · {post.vote_count}
                      </span>
                    </Button>

                    <Button
                      type="button"
                      variant={isExpanded ? "secondary" : "ghost"}
                      size="sm"
                      aria-expanded={isExpanded}
                      onClick={() => toggleExpanded(post.id)}
                      className="h-8 rounded-full px-3 text-xs text-muted-foreground tabular-nums hover:text-foreground"
                    >
                      <MessageSquare className="size-3.5" aria-hidden="true" />
                      <span>
                        {formatCountLabel(
                          post.comment_count,
                          "reply",
                          "replies",
                          true,
                        )}
                      </span>
                      <ChevronDown
                        className={cn(
                          "size-3.5 transition-transform duration-150 ease-out",
                          isExpanded && "rotate-180",
                        )}
                        aria-hidden="true"
                      />
                    </Button>
                  </div>

                  {post.isOwner && (
                    <ConfirmDeleteButton
                      label="Delete discussion"
                      onConfirm={() => handleDeletePost(post.id)}
                      disabled={deletingPostId === post.id}
                    />
                  )}
                </CardFooter>

                {isExpanded && (
                  <DiscussionThreadReplies
                    postId={post.id}
                    universityId={universityId}
                  />
                )}
              </Card>
            );
          })}
      </div>
    </div>
  );
}
