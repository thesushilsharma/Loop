"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  ArrowUp,
  CheckCircle2,
  CornerDownRight,
  MessageSquare,
} from "lucide-react";
import { useMemo, useState } from "react";
import {
  deleteDiscussionReply,
  replyToDiscussion,
  toggleReplyVote,
} from "@/app/actions/postDiscussion";
import {
  type DiscussionReplyItem,
  getDiscussionReplies,
} from "@/app/actions/posts.actions";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDeleteButton } from "@/components/ui/confirm-delete-button";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { cn, formatCountLabel, formatSafeDate, getInitials } from "@/lib/utils";

const MAX_REPLY_LENGTH = 1000;
const MAX_VISUAL_DEPTH = 3;

interface ReplyTreeNode extends DiscussionReplyItem {
  children: ReplyTreeNode[];
}

function buildReplyTree(replies: DiscussionReplyItem[]): ReplyTreeNode[] {
  const nodesById = new Map<number, ReplyTreeNode>();
  for (const reply of replies) {
    nodesById.set(reply.id, { ...reply, children: [] });
  }

  const roots: ReplyTreeNode[] = [];
  for (const reply of replies) {
    const node = nodesById.get(reply.id);
    if (!node) continue;

    const parent =
      reply.parentCommentId !== null
        ? nodesById.get(reply.parentCommentId)
        : undefined;
    if (parent && parent.id !== node.id) {
      parent.children.push(node);
    } else {
      roots.push(node);
    }
  }

  return roots;
}

function ReplyComposer({
  ariaLabel,
  placeholder,
  submitLabel = "Reply",
  pendingLabel = "Replying…",
  onSubmit,
  onCancel,
}: {
  ariaLabel: string;
  placeholder: string;
  submitLabel?: string;
  pendingLabel?: string;
  onSubmit: (content: string) => Promise<string | null>;
  onCancel?: () => void;
}) {
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) {
      setError("Reply cannot be empty.");
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      const serverError = await onSubmit(trimmed);
      if (serverError) {
        setError(serverError);
        return;
      }
      setText("");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2">
      <Textarea
        aria-label={ariaLabel}
        rows={2}
        maxLength={MAX_REPLY_LENGTH}
        value={text}
        onChange={(event) => {
          setText(event.target.value);
          if (error) setError(null);
        }}
        placeholder={placeholder}
        disabled={isSubmitting}
        aria-invalid={Boolean(error)}
        className="min-h-16 resize-none bg-background"
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-h-5 min-w-0 flex-1">
          {error ? (
            <p
              role="alert"
              className="text-xs leading-5 text-destructive wrap-anywhere"
            >
              {error}
            </p>
          ) : (
            <span className="text-xs leading-5 text-muted-foreground tabular-nums">
              {text.length}/{MAX_REPLY_LENGTH}
            </span>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {onCancel && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={isSubmitting}
              onClick={onCancel}
              className="h-8 rounded-full px-3 text-xs"
            >
              Cancel
            </Button>
          )}
          <Button
            type="submit"
            size="sm"
            disabled={isSubmitting}
            className="h-8 rounded-full px-4"
          >
            <span className="grid items-center">
              <span
                className={cn(
                  "col-start-1 row-start-1 inline-flex items-center justify-center transition-opacity duration-150 ease-out",
                  isSubmitting ? "invisible opacity-0" : "visible opacity-100",
                )}
              >
                {submitLabel}
              </span>
              <span
                aria-hidden={!isSubmitting}
                className={cn(
                  "col-start-1 row-start-1 inline-flex items-center justify-center gap-1.5 transition-opacity duration-150 ease-out",
                  isSubmitting ? "visible opacity-100" : "invisible opacity-0",
                )}
              >
                <Spinner aria-hidden="true" />
                {pendingLabel}
              </span>
            </span>
          </Button>
        </div>
      </div>
    </form>
  );
}

function ReplyThreadNode({
  node,
  depth,
  replyingToId,
  votingReplyId,
  deletingReplyId,
  collapsedBranchIds,
  onToggleReplyForm,
  onToggleBranch,
  onVoteReply,
  onDeleteReply,
  onSubmitNestedReply,
}: {
  node: ReplyTreeNode;
  depth: number;
  replyingToId: number | null;
  votingReplyId: number | null;
  deletingReplyId: number | null;
  collapsedBranchIds: number[];
  onToggleReplyForm: (commentId: number | null) => void;
  onToggleBranch: (commentId: number) => void;
  onVoteReply: (commentId: number) => Promise<void>;
  onDeleteReply: (commentId: number) => Promise<void>;
  onSubmitNestedReply: (
    parentCommentId: number,
    content: string,
  ) => Promise<string | null>;
}) {
  const isReplyingHere = replyingToId === node.id;
  const isBranchCollapsed = collapsedBranchIds.includes(node.id);
  const hasChildren = node.children.length > 0;

  return (
    <div className="flex flex-col">
      <div className="flex flex-col gap-2 rounded-lg border bg-card px-4 py-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <Avatar className="size-6 shrink-0">
              <AvatarFallback className="bg-primary/10 text-[10px] font-semibold text-primary">
                {getInitials(undefined, undefined, node.authorHandle)}
              </AvatarFallback>
            </Avatar>
            <span
              dir="auto"
              className="min-w-0 truncate text-xs font-medium text-foreground"
            >
              @{node.authorHandle}
            </span>
            {node.isVerifiedStudent && (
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
            <span className="shrink-0 text-[11px] text-muted-foreground">
              · {formatSafeDate(node.created_at)}
            </span>
          </div>

          {node.isOwner && (
            <ConfirmDeleteButton
              label="Delete reply"
              onConfirm={() => onDeleteReply(node.id)}
              disabled={deletingReplyId === node.id}
            />
          )}
        </div>

        <p
          dir="auto"
          className="text-sm leading-relaxed text-muted-foreground wrap-anywhere"
        >
          {node.content}
        </p>

        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          <Button
            type="button"
            variant={node.hasUpvoted ? "secondary" : "ghost"}
            size="sm"
            disabled={votingReplyId === node.id || deletingReplyId === node.id}
            aria-pressed={node.hasUpvoted}
            onClick={() => void onVoteReply(node.id)}
            className={cn(
              "h-7 rounded-full px-2.5 text-xs tabular-nums",
              node.hasUpvoted
                ? "text-primary"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <ArrowUp className="size-3" aria-hidden="true" />
            <span>Upvote</span>
            <span className="text-muted-foreground">· {node.voteCount}</span>
          </Button>

          <Button
            type="button"
            variant={isReplyingHere ? "secondary" : "ghost"}
            size="sm"
            aria-expanded={isReplyingHere}
            onClick={() => onToggleReplyForm(isReplyingHere ? null : node.id)}
            className="h-7 rounded-full px-2.5 text-xs text-muted-foreground hover:text-foreground"
          >
            <CornerDownRight className="size-3" aria-hidden="true" />
            <span>Reply</span>
          </Button>

          {hasChildren && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              aria-expanded={!isBranchCollapsed}
              onClick={() => onToggleBranch(node.id)}
              className="h-7 rounded-full px-2.5 text-xs text-muted-foreground tabular-nums hover:text-foreground"
            >
              <MessageSquare className="size-3" aria-hidden="true" />
              <span>
                {isBranchCollapsed
                  ? `Show ${formatCountLabel(node.children.length, "reply", "replies", true)}`
                  : `Hide ${formatCountLabel(node.children.length, "reply", "replies", true)}`}
              </span>
            </Button>
          )}
        </div>

        {isReplyingHere && (
          <div className="mt-1 rounded-lg border border-border/70 bg-muted/30 p-3">
            <p className="mb-2 text-xs font-medium text-muted-foreground">
              Replying to{" "}
              <span className="text-foreground">@{node.authorHandle}</span>
            </p>
            <ReplyComposer
              ariaLabel={`Reply to @${node.authorHandle}`}
              placeholder={`Reply to @${node.authorHandle}…`}
              submitLabel="Post reply"
              onSubmit={(content) => onSubmitNestedReply(node.id, content)}
              onCancel={() => onToggleReplyForm(null)}
            />
          </div>
        )}
      </div>

      {hasChildren && !isBranchCollapsed && (
        <div
          className={cn(
            "mt-3 flex flex-col gap-3",
            depth < MAX_VISUAL_DEPTH &&
              "ml-3 border-l-2 border-border/70 pl-3.5 sm:ml-4 sm:pl-4",
          )}
        >
          {node.children.map((child) => (
            <ReplyThreadNode
              key={child.id}
              node={child}
              depth={depth + 1}
              replyingToId={replyingToId}
              votingReplyId={votingReplyId}
              deletingReplyId={deletingReplyId}
              collapsedBranchIds={collapsedBranchIds}
              onToggleReplyForm={onToggleReplyForm}
              onToggleBranch={onToggleBranch}
              onVoteReply={onVoteReply}
              onDeleteReply={onDeleteReply}
              onSubmitNestedReply={onSubmitNestedReply}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function DiscussionThreadReplies({
  postId,
  universityId,
}: {
  postId: number;
  universityId: string;
}) {
  const queryClient = useQueryClient();
  const [replyingToId, setReplyingToId] = useState<number | null>(null);
  const [votingReplyId, setVotingReplyId] = useState<number | null>(null);
  const [deletingReplyId, setDeletingReplyId] = useState<number | null>(null);
  const [collapsedBranchIds, setCollapsedBranchIds] = useState<number[]>([]);
  const [threadActionError, setThreadActionError] = useState<string | null>(
    null,
  );

  const {
    data: replies,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["discussion-replies", postId],
    queryFn: () => getDiscussionReplies(postId),
    staleTime: 30000,
  });

  const replyTree = useMemo(() => buildReplyTree(replies ?? []), [replies]);

  const invalidateThreadQueries = () =>
    Promise.all([
      queryClient.invalidateQueries({
        queryKey: ["discussion-replies", postId],
      }),
      queryClient.invalidateQueries({
        queryKey: ["discussions", universityId],
      }),
    ]);

  const handleSubmitReply = async (
    content: string,
    parentCommentId: number | null = null,
  ): Promise<string | null> => {
    setThreadActionError(null);

    try {
      const result = await replyToDiscussion(postId, content, parentCommentId);
      if (!result.success) {
        return result.error ?? "Failed to post reply.";
      }

      if (parentCommentId !== null) {
        setReplyingToId(null);
        setCollapsedBranchIds((prev) =>
          prev.filter((id) => id !== parentCommentId),
        );
      }

      await invalidateThreadQueries();
      return null;
    } catch {
      return "Failed to post reply.";
    }
  };

  const handleVoteReply = async (commentId: number) => {
    if (votingReplyId === commentId) return;
    setThreadActionError(null);
    setVotingReplyId(commentId);

    const queryKey = ["discussion-replies", postId];
    const previous = queryClient.getQueryData<DiscussionReplyItem[]>(queryKey);

    queryClient.setQueryData<DiscussionReplyItem[]>(queryKey, (current) =>
      current?.map((item) => {
        if (item.id !== commentId) return item;
        const nextVoted = !item.hasUpvoted;
        return {
          ...item,
          hasUpvoted: nextVoted,
          voteCount: nextVoted ? item.voteCount + 1 : item.voteCount - 1,
        };
      }),
    );

    try {
      const result = await toggleReplyVote(commentId);
      if (!result.success) {
        if (previous) {
          queryClient.setQueryData(queryKey, previous);
        }
        setThreadActionError(result.error ?? "Failed to update reply vote.");
        return;
      }

      await queryClient.invalidateQueries({ queryKey });
    } catch {
      if (previous) {
        queryClient.setQueryData(queryKey, previous);
      }
      setThreadActionError("Failed to update reply vote.");
    } finally {
      setVotingReplyId(null);
    }
  };

  const handleDeleteReply = async (commentId: number) => {
    setThreadActionError(null);
    setDeletingReplyId(commentId);

    try {
      const result = await deleteDiscussionReply(commentId);
      if (!result.success) {
        setThreadActionError(result.error ?? "Failed to delete reply.");
        return;
      }

      if (replyingToId === commentId) {
        setReplyingToId(null);
      }
      await invalidateThreadQueries();
    } catch {
      setThreadActionError("Failed to delete reply.");
    } finally {
      setDeletingReplyId(null);
    }
  };

  const handleToggleBranch = (commentId: number) => {
    setCollapsedBranchIds((prev) =>
      prev.includes(commentId)
        ? prev.filter((id) => id !== commentId)
        : [...prev, commentId],
    );
  };

  return (
    <div className="flex flex-col gap-4 border-t bg-muted/20 px-6 py-4">
      {isLoading && (
        <div className="flex flex-col gap-2">
          <Skeleton className="h-14 w-full rounded-lg" />
        </div>
      )}

      {isError && (
        <Alert variant="destructive">
          <AlertCircle aria-hidden="true" />
          <AlertDescription>Failed to load replies.</AlertDescription>
        </Alert>
      )}

      {threadActionError && (
        <Alert variant="destructive" aria-live="polite">
          <AlertCircle aria-hidden="true" />
          <AlertDescription>{threadActionError}</AlertDescription>
        </Alert>
      )}

      {!isLoading && !isError && replies?.length === 0 && (
        <p className="text-xs text-muted-foreground">
          No replies yet. Share an answer or follow-up below.
        </p>
      )}

      {!isLoading && !isError && replyTree.length > 0 && (
        <div className="flex flex-col gap-3">
          {replyTree.map((node) => (
            <ReplyThreadNode
              key={node.id}
              node={node}
              depth={0}
              replyingToId={replyingToId}
              votingReplyId={votingReplyId}
              deletingReplyId={deletingReplyId}
              collapsedBranchIds={collapsedBranchIds}
              onToggleReplyForm={setReplyingToId}
              onToggleBranch={handleToggleBranch}
              onVoteReply={handleVoteReply}
              onDeleteReply={handleDeleteReply}
              onSubmitNestedReply={(parentCommentId, content) =>
                handleSubmitReply(content, parentCommentId)
              }
            />
          ))}
        </div>
      )}

      <ReplyComposer
        ariaLabel="Write a reply"
        placeholder="Write a reply…"
        onSubmit={(content) => handleSubmitReply(content, null)}
      />
    </div>
  );
}
