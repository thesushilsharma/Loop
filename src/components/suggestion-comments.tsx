"use client";

import { useForm } from "@tanstack/react-form";
import {
  AlertCircle,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Edit,
  MessageSquare,
} from "lucide-react";
import { useState } from "react";
import { z } from "zod";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { ConfirmDeleteButton } from "@/components/ui/confirm-delete-button";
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
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { useSuggestionComments } from "@/hooks/useSuggestionComments";
import { authClient } from "@/lib/auth/client";
import { toFieldErrors } from "@/lib/form-utils";
import {
  cn,
  formatCount,
  formatSafeDate,
  formatSafeRelativeTime,
} from "@/lib/utils";

const PAGE_SIZE = 20;
const MAX_COMMENT_LENGTH = 1000;

const commentFormSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, "Comment cannot be empty")
    .max(
      MAX_COMMENT_LENGTH,
      `Comment must be ${MAX_COMMENT_LENGTH} characters or less`,
    ),
});

interface SuggestionCommentsProps {
  postId: number;
}

export function SuggestionComments({ postId }: SuggestionCommentsProps) {
  const {
    comments,
    loading,
    error,
    createComment,
    updateComment,
    deleteComment,
    voteComment,
  } = useSuggestionComments(postId);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editContent, setEditContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const { data: session } = authClient.useSession();
  const user = session?.user ?? null;

  const form = useForm({
    defaultValues: {
      content: "",
    },
    validators: {
      onSubmit: commentFormSchema,
    },
    onSubmit: async ({ value }) => {
      setActionError(null);

      const formData = new FormData();
      formData.append("postId", postId.toString());
      formData.append("content", value.content.trim());

      const result = await createComment(formData);

      if (result.error) {
        setActionError(result.error);
      } else {
        form.reset();
      }
    },
  });

  const handleStartEdit = (commentId: number, content: string) => {
    setEditingId(commentId);
    setEditContent(content);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditContent("");
  };

  const handleSubmitEdit = async (commentId: number) => {
    if (!editContent.trim()) return;

    setSubmitting(true);
    setActionError(null);

    const formData = new FormData();
    formData.append("commentId", commentId.toString());
    formData.append("content", editContent);

    const result = await updateComment(formData);

    if (result.error) {
      setActionError(result.error);
    } else {
      setEditingId(null);
      setEditContent("");
    }

    setSubmitting(false);
  };

  const handleDeleteComment = async (commentId: number) => {
    setActionError(null);

    const formData = new FormData();
    formData.append("commentId", commentId.toString());

    const result = await deleteComment(formData);

    if (result.error) {
      setActionError(result.error);
    }
  };

  const handleVoteComment = async (commentId: number, isUpvote: boolean) => {
    setActionError(null);

    const formData = new FormData();
    formData.append("commentId", commentId.toString());
    formData.append("isUpvote", isUpvote.toString());

    const result = await voteComment(formData);

    if (result.error) {
      setActionError(result.error);
    }
  };

  const totalComments = comments.length;
  const totalPages = Math.max(1, Math.ceil(totalComments / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;
  const visibleComments = comments.slice(startIdx, startIdx + PAGE_SIZE);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        <h2 className="text-xl font-bold tracking-tight">Comments</h2>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            void form.handleSubmit();
          }}
        >
          <FieldGroup>
            <form.Field name="content">
              {(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid;

                return (
                  <>
                    <Field data-invalid={isInvalid || undefined}>
                      <FieldLabel htmlFor="new-comment" className="sr-only">
                        Add a comment
                      </FieldLabel>
                      <form.Subscribe selector={(state) => state.isSubmitting}>
                        {(isSubmitting) => (
                          <Textarea
                            id="new-comment"
                            name={field.name}
                            value={field.state.value}
                            onBlur={field.handleBlur}
                            onChange={(event) =>
                              field.handleChange(event.target.value)
                            }
                            placeholder="Add a comment…"
                            rows={3}
                            maxLength={MAX_COMMENT_LENGTH}
                            disabled={isSubmitting}
                            aria-invalid={isInvalid}
                          />
                        )}
                      </form.Subscribe>
                      {isInvalid && (
                        <FieldError
                          errors={toFieldErrors(field.state.meta.errors)}
                        />
                      )}
                    </Field>

                    {actionError && (
                      <Alert variant="destructive" aria-live="polite">
                        <AlertCircle aria-hidden="true" />
                        <AlertDescription>{actionError}</AlertDescription>
                      </Alert>
                    )}

                    <form.Subscribe selector={(state) => state.isSubmitting}>
                      {(isSubmitting) => (
                        <div className="flex items-center justify-between gap-4">
                          <Button type="submit" disabled={isSubmitting}>
                            {isSubmitting ? (
                              <>
                                <Spinner data-icon="inline-start" />
                                Posting…
                              </>
                            ) : (
                              "Post Comment"
                            )}
                          </Button>
                          <span className="text-xs text-muted-foreground tabular-nums">
                            {field.state.value.length}/{MAX_COMMENT_LENGTH}
                          </span>
                        </div>
                      )}
                    </form.Subscribe>
                  </>
                );
              }}
            </form.Field>
          </FieldGroup>
        </form>
      </div>

      <div className="flex flex-col gap-4">
        {loading ? (
          ["a", "b", "c"].map((key) => (
            <Card key={`s-comment-${key}`}>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-24" />
                </div>
              </CardHeader>
              <CardContent>
                <Skeleton className="h-16 w-full" />
              </CardContent>
            </Card>
          ))
        ) : error ? (
          <Alert variant="destructive" aria-live="polite">
            <AlertCircle aria-hidden="true" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : comments.length === 0 ? (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <MessageSquare aria-hidden="true" />
              </EmptyMedia>
              <EmptyTitle>No comments yet</EmptyTitle>
              <EmptyDescription>
                Be the first to share feedback on this suggestion.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <>
            {visibleComments.map((comment) => {
              const isAuthor = user?.id === comment.authId;
              const isEditing = editingId === comment.commentId;
              const authorDisplay =
                comment.user?.name?.trim() ||
                comment.user?.emailId?.trim() ||
                "Anonymous";
              const votes = comment.votes || 0;

              return (
                <Card key={comment.commentId}>
                  <CardHeader>
                    <div className="flex items-start justify-between gap-2">
                      <CardDescription
                        dir="auto"
                        className="min-w-0 flex-1 wrap-anywhere"
                      >
                        <span className="font-medium text-foreground">
                          {authorDisplay}
                        </span>{" "}
                        •{" "}
                        <span title={formatSafeDate(comment.createdAt)}>
                          {formatSafeRelativeTime(comment.createdAt)}
                        </span>
                        {comment.updatedAt > comment.createdAt && " (edited)"}
                      </CardDescription>

                      {isAuthor && !isEditing && (
                        <div className="flex shrink-0 gap-1">
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label="Edit comment"
                            onClick={() =>
                              handleStartEdit(
                                comment.commentId,
                                comment.content,
                              )
                            }
                          >
                            <Edit aria-hidden="true" />
                          </Button>
                          <ConfirmDeleteButton
                            label="Delete comment"
                            onConfirm={() =>
                              handleDeleteComment(comment.commentId)
                            }
                          />
                        </div>
                      )}
                    </div>
                  </CardHeader>

                  <CardContent>
                    {isEditing ? (
                      <div className="flex flex-col gap-2">
                        <Textarea
                          value={editContent}
                          onChange={(e) => setEditContent(e.target.value)}
                          rows={3}
                          maxLength={MAX_COMMENT_LENGTH}
                          disabled={submitting}
                        />
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => handleSubmitEdit(comment.commentId)}
                            disabled={submitting || !editContent.trim()}
                          >
                            Save
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={handleCancelEdit}
                            disabled={submitting}
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <p
                        dir="auto"
                        className="whitespace-pre-wrap text-sm text-foreground wrap-anywhere"
                      >
                        {comment.content}
                      </p>
                    )}
                  </CardContent>

                  <CardFooter>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label="Upvote comment"
                        onClick={() =>
                          handleVoteComment(comment.commentId, true)
                        }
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
                        aria-label="Downvote comment"
                        onClick={() =>
                          handleVoteComment(comment.commentId, false)
                        }
                        className="text-muted-foreground hover:text-destructive"
                      >
                        <ChevronDown aria-hidden="true" />
                      </Button>
                    </div>
                  </CardFooter>
                </Card>
              );
            })}

            {totalPages > 1 && (
              <div className="flex flex-wrap items-center justify-between gap-4 border-t pt-4">
                <p className="text-sm text-muted-foreground tabular-nums">
                  Showing {formatCount(startIdx + 1)}–
                  {formatCount(Math.min(startIdx + PAGE_SIZE, totalComments))}{" "}
                  of {formatCount(totalComments)}
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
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
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={safePage >= totalPages}
                  >
                    Next
                    <ChevronRight data-icon="inline-end" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
