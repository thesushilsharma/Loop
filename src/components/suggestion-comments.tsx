"use client";

import { useKindeBrowserClient } from "@kinde-oss/kinde-auth-nextjs";
import { formatDistanceToNow } from "date-fns";
import {
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Edit,
  MessageSquare,
  Trash,
} from "lucide-react";
import { useRef, useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { useSuggestionComments } from "@/hooks/useSuggestionComments";
import { cn } from "@/lib/utils";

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
  const [newComment, setNewComment] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editContent, setEditContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const commentInputRef = useRef<HTMLTextAreaElement>(null);
  const { user } = useKindeBrowserClient();

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    setSubmitting(true);
    setActionError(null);

    const formData = new FormData();
    formData.append("postId", postId.toString());
    formData.append("content", newComment);

    const result = await createComment(formData);

    if (result.error) {
      setActionError(result.error);
    } else {
      setNewComment("");
    }

    setSubmitting(false);
  };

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
    if (!confirm("Are you sure you want to delete this comment?")) return;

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

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        <h2 className="text-xl font-bold tracking-tight">Comments</h2>

        <form onSubmit={handleSubmitComment}>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="new-comment" className="sr-only">
                Add a comment
              </FieldLabel>
              <Textarea
                id="new-comment"
                ref={commentInputRef}
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Add a comment..."
                rows={3}
                disabled={submitting}
              />
            </Field>

            {actionError && (
              <Alert variant="destructive">
                <AlertCircle />
                <AlertDescription>{actionError}</AlertDescription>
              </Alert>
            )}

            <div>
              <Button type="submit" disabled={submitting || !newComment.trim()}>
                {submitting ? (
                  <>
                    <Spinner data-icon="inline-start" />
                    Posting...
                  </>
                ) : (
                  "Post Comment"
                )}
              </Button>
            </div>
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
          <Alert variant="destructive">
            <AlertCircle />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : comments.length === 0 ? (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <MessageSquare />
              </EmptyMedia>
              <EmptyTitle>No comments yet</EmptyTitle>
              <EmptyDescription>
                Be the first to share feedback on this suggestion.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          comments.map((comment) => {
            const isAuthor = user?.id === comment.authId;
            const isEditing = editingId === comment.commentId;

            return (
              <Card key={comment.commentId}>
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <CardDescription>
                      <span className="font-medium text-foreground">
                        {comment.user?.name ||
                          comment.user?.emailId ||
                          "Anonymous"}
                      </span>{" "}
                      •{" "}
                      {formatDistanceToNow(new Date(comment.createdAt), {
                        addSuffix: true,
                      })}
                      {comment.updatedAt > comment.createdAt && " (edited)"}
                    </CardDescription>

                    {isAuthor && !isEditing && (
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label="Edit comment"
                          onClick={() =>
                            handleStartEdit(comment.commentId, comment.content)
                          }
                        >
                          <Edit />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label="Delete comment"
                          onClick={() => handleDeleteComment(comment.commentId)}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash />
                        </Button>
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
                    <p className="whitespace-pre-wrap text-sm text-foreground">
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
                      onClick={() => handleVoteComment(comment.commentId, true)}
                      className="text-muted-foreground hover:text-success"
                    >
                      <ChevronUp />
                    </Button>
                    <span
                      className={cn(
                        "min-w-6 text-center text-sm font-medium",
                        comment.votes > 0
                          ? "text-success"
                          : comment.votes < 0
                            ? "text-destructive"
                            : "text-foreground",
                      )}
                    >
                      {comment.votes || 0}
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
                      <ChevronDown />
                    </Button>
                  </div>
                </CardFooter>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
