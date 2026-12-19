"use client";

import { useForm } from "@tanstack/react-form";
import {
  AlertCircle,
  CheckCircle2,
  MessageSquare,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";
import { useActionState, useEffect, useState } from "react";
import { z } from "zod";
import { postComment, postVoteComment } from "@/app/actions/uniComments";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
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
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Meter } from "@/components/ui/meter";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { toFieldErrors } from "@/lib/form-utils";
import type { UniComment, UniReply } from "@/lib/types/comments";
import {
  cn,
  formatCount,
  formatCountLabel,
  formatSafeDate,
  getInitials,
} from "@/lib/utils";
import { getUniversityComments } from "@/server/dbComments";

type FormActionResponse = {
  success?: boolean;
  message?: string;
  error?: string;
};

const commentSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, "Comment cannot be empty")
    .max(1000, "Comment must be 1000 characters or less"),
});

export function CommentsSection({ universityId }: { universityId: number }) {
  const [comments, setComments] = useState<UniComment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [commentState, setCommentState] = useState<FormActionResponse>({});

  const initialState: FormActionResponse = {
    message: "",
    error: "",
    success: false,
  };

  const [voteState, postVoteAction, _isVotePending] = useActionState(
    postVoteComment,
    initialState,
  );

  const commentForm = useForm({
    defaultValues: {
      content: "",
    },
    validators: {
      onSubmit: commentSchema,
    },
    onSubmit: async ({ value }) => {
      setCommentState({});

      const formData = new FormData();
      formData.append("universityId", String(universityId));
      formData.append("content", value.content.trim());

      const result = await postComment(initialState, formData);
      setCommentState(result);

      if (result.success) {
        commentForm.reset();
        const data = await getUniversityComments(universityId);
        setComments(data || []);
      }
    },
  });

  useEffect(() => {
    async function fetchComments() {
      try {
        setIsLoading(true);
        const data = await getUniversityComments(universityId);
        setComments(data || []);
      } catch (error) {
        console.error("Error fetching comments:", error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchComments();
  }, [universityId]);

  useEffect(() => {
    async function refetchOnVote() {
      if (voteState.success) {
        const data = await getUniversityComments(universityId);
        setComments(data || []);
      }
    }
    refetchOnVote();
  }, [voteState, universityId]);

  return (
    <section className="mx-auto flex w-full max-w-4xl flex-col gap-6">
      <h2 className="text-2xl font-bold tracking-tight">Comments</h2>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Add a Comment</CardTitle>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void commentForm.handleSubmit();
            }}
          >
            <FieldGroup>
              <commentForm.Field name="content">
                {(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid;

                  return (
                    <Field data-invalid={isInvalid || undefined}>
                      <FieldLabel
                        htmlFor="uni-comment-content"
                        className="sr-only"
                      >
                        Comment
                      </FieldLabel>
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                        <commentForm.Subscribe
                          selector={(state) => state.isSubmitting}
                        >
                          {(isSubmitting) => (
                            <>
                              <Input
                                id="uni-comment-content"
                                name={field.name}
                                autoComplete="off"
                                enterKeyHint="send"
                                maxLength={1000}
                                placeholder="Share your thoughts…"
                                value={field.state.value}
                                onBlur={field.handleBlur}
                                onChange={(event) =>
                                  field.handleChange(event.target.value)
                                }
                                disabled={isSubmitting}
                                aria-invalid={isInvalid}
                                className="flex-1"
                              />
                              <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting ? (
                                  <>
                                    <Spinner data-icon="inline-start" />
                                    Posting…
                                  </>
                                ) : (
                                  "Post"
                                )}
                              </Button>
                            </>
                          )}
                        </commentForm.Subscribe>
                      </div>
                      {isInvalid && (
                        <FieldError
                          errors={toFieldErrors(field.state.meta.errors)}
                        />
                      )}
                    </Field>
                  );
                }}
              </commentForm.Field>
            </FieldGroup>
          </form>
        </CardContent>
        {(commentState.error ||
          (commentState.success && commentState.message) ||
          voteState.error) && (
          <CardFooter className="flex flex-col items-stretch gap-2">
            {commentState.error && (
              <Alert variant="destructive" aria-live="polite">
                <AlertCircle aria-hidden="true" />
                <AlertDescription>{commentState.error}</AlertDescription>
              </Alert>
            )}
            {commentState.success && commentState.message && (
              <Alert aria-live="polite">
                <CheckCircle2 className="text-success" aria-hidden="true" />
                <AlertDescription>{commentState.message}</AlertDescription>
              </Alert>
            )}
            {voteState.error && (
              <Alert variant="destructive" aria-live="polite">
                <AlertCircle aria-hidden="true" />
                <AlertDescription>{voteState.error}</AlertDescription>
              </Alert>
            )}
          </CardFooter>
        )}
      </Card>

      <div className="flex flex-col gap-4">
        {isLoading ? (
          ["a", "b"].map((key) => (
            <Card key={`comment-skeleton-${key}`}>
              <CardHeader>
                <Skeleton className="h-5 w-48" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-16 w-full" />
              </CardContent>
            </Card>
          ))
        ) : comments.length === 0 ? (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <MessageSquare aria-hidden="true" />
              </EmptyMedia>
              <EmptyTitle>No comments yet</EmptyTitle>
              <EmptyDescription>
                Be the first to share your thoughts!
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          comments.map((comment) => (
            <CommentItem
              key={comment.commentId}
              comment={comment}
              voteAction={postVoteAction}
            />
          ))
        )}
      </div>
    </section>
  );
}

function CommentItem({
  comment,
  voteAction,
}: {
  comment: UniComment;
  voteAction: (formData: FormData) => void;
}) {
  const totalVotes = (comment.upvotes || 0) + (comment.downvotes || 0);
  const sentimentScore =
    totalVotes > 0 ? ((comment.upvotes || 0) / totalVotes) * 100 : 50;

  return (
    <Card
      className={cn(
        "transition-[border-color,box-shadow] duration-150",
        sentimentScore >= 80
          ? "border-success/40"
          : sentimentScore <= 30
            ? "border-destructive/40"
            : "",
      )}
    >
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 flex-1 items-start gap-3">
            <Avatar className="shrink-0">
              <AvatarImage
                src={`https://i.pravatar.cc/150?u=${comment.userId}`}
                alt={comment.userId || "User avatar"}
              />
              <AvatarFallback>
                {getInitials(undefined, undefined, comment.userId)}
              </AvatarFallback>
            </Avatar>
            <div className="flex min-w-0 flex-1 flex-col">
              <p dir="auto" className="text-sm font-medium wrap-anywhere">
                {comment.userId}
              </p>
              <p className="text-xs text-muted-foreground">
                {formatSafeDate(comment.createdAt)}
              </p>
            </div>
          </div>
          <Badge variant="outline" className="shrink-0 tabular-nums">
            {formatCountLabel(totalVotes, "vote", "votes", true)}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        <p dir="auto" className="text-sm leading-relaxed wrap-anywhere">
          {comment.content}
        </p>
        <Meter value={sentimentScore} size="sm" />
      </CardContent>

      <CardFooter className="flex flex-col items-start gap-4">
        <div className="flex flex-wrap gap-2">
          <form action={voteAction}>
            <input type="hidden" name="commentId" value={comment.commentId} />
            <input type="hidden" name="isUpvote" value="true" />
            <Button
              variant="outline"
              size="sm"
              type="submit"
              className="text-success tabular-nums"
            >
              <ThumbsUp data-icon="inline-start" aria-hidden="true" />
              {formatCount(comment.upvotes || 0, true)}
            </Button>
          </form>

          <form action={voteAction}>
            <input type="hidden" name="commentId" value={comment.commentId} />
            <input type="hidden" name="isUpvote" value="false" />
            <Button
              variant="outline"
              size="sm"
              type="submit"
              className="text-destructive tabular-nums"
            >
              <ThumbsDown data-icon="inline-start" aria-hidden="true" />
              {formatCount(comment.downvotes || 0, true)}
            </Button>
          </form>
        </div>

        {comment.replies && comment.replies.length > 0 && (
          <div className="flex w-full flex-col gap-3">
            <Separator />
            <h4 className="text-sm font-medium">Replies</h4>
            <div className="flex flex-col gap-3 border-l-2 pl-4">
              {comment.replies.map((reply: UniReply) => (
                <div key={reply.replyId} className="flex items-start gap-3">
                  <Avatar className="size-6 shrink-0">
                    <AvatarImage
                      src={`https://i.pravatar.cc/150?u=${reply.userId}`}
                      alt={reply.userId || "User avatar"}
                    />
                    <AvatarFallback>
                      {getInitials(undefined, undefined, reply.userId)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <p dir="auto" className="text-xs font-medium wrap-anywhere">
                      {reply.userId}
                    </p>
                    <p
                      dir="auto"
                      className="text-sm text-muted-foreground wrap-anywhere"
                    >
                      {reply.content}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardFooter>
    </Card>
  );
}
