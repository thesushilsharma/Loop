"use client";

import {
  AlertCircle,
  CheckCircle2,
  MessageSquare,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";
import { useActionState, useEffect, useState } from "react";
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
import { Input } from "@/components/ui/input";
import { Meter } from "@/components/ui/meter";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import type { UniComment, UniReply } from "@/lib/types/comments";
import { cn } from "@/lib/utils";
import { getUniversityComments } from "@/server/dbComments";

type FormActionResponse = {
  success: boolean;
  message: string;
  error: string;
};

export function CommentsSection({ universityId }: { universityId: number }) {
  const [comments, setComments] = useState<UniComment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [newComment, setNewComment] = useState("");

  const initialState: FormActionResponse = {
    message: "",
    error: "",
    success: false,
  };

  const [commentState, postCommentAction, isCommentPending] = useActionState(
    postComment,
    initialState,
  );
  const [voteState, postVoteAction, _isVotePending] = useActionState(
    postVoteComment,
    initialState,
  );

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
    async function refetchOnSuccess() {
      if (commentState.success) {
        setNewComment("");
        const data = await getUniversityComments(universityId);
        setComments(data || []);
      }
    }
    refetchOnSuccess();
  }, [commentState, universityId]);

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
          <form className="flex gap-3" action={postCommentAction}>
            <input type="hidden" name="universityId" value={universityId} />
            <Input
              name="content"
              enterKeyHint="send"
              placeholder="Share your thoughts..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              required
              className="flex-1"
            />
            <Button type="submit" disabled={isCommentPending}>
              {isCommentPending ? (
                <>
                  <Spinner data-icon="inline-start" />
                  Posting
                </>
              ) : (
                "Post"
              )}
            </Button>
          </form>
        </CardContent>
        {(commentState.error ||
          (commentState.success && commentState.message) ||
          voteState.error) && (
          <CardFooter className="flex flex-col items-stretch gap-2">
            {commentState.error && (
              <Alert variant="destructive">
                <AlertCircle />
                <AlertDescription>{commentState.error}</AlertDescription>
              </Alert>
            )}
            {commentState.success && commentState.message && (
              <Alert>
                <CheckCircle2 className="text-success" />
                <AlertDescription>{commentState.message}</AlertDescription>
              </Alert>
            )}
            {voteState.error && (
              <Alert variant="destructive">
                <AlertCircle />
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
                <MessageSquare />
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
        "transition-all duration-200",
        sentimentScore >= 80
          ? "border-success/40"
          : sentimentScore <= 30
            ? "border-destructive/40"
            : "",
      )}
    >
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <Avatar>
              <AvatarImage
                src={`https://i.pravatar.cc/150?u=${comment.userId}`}
                alt={comment.userId || "User avatar"}
              />
              <AvatarFallback>
                {comment.userId?.charAt(0)?.toUpperCase() || "U"}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col">
              <p className="text-sm font-medium">{comment.userId}</p>
              <p className="text-xs text-muted-foreground">
                {new Date(comment.createdAt || "").toLocaleDateString()}
              </p>
            </div>
          </div>
          <Badge variant="outline">
            {totalVotes} {totalVotes === 1 ? "vote" : "votes"}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        <p className="text-sm leading-relaxed">{comment.content}</p>
        <Meter value={sentimentScore} size="sm" />
      </CardContent>

      <CardFooter className="flex flex-col items-start gap-4">
        <div className="flex gap-2">
          <form action={voteAction}>
            <input type="hidden" name="commentId" value={comment.commentId} />
            <input type="hidden" name="isUpvote" value="true" />
            <Button
              variant="outline"
              size="sm"
              type="submit"
              className="text-success"
            >
              <ThumbsUp data-icon="inline-start" />
              {comment.upvotes || 0}
            </Button>
          </form>

          <form action={voteAction}>
            <input type="hidden" name="commentId" value={comment.commentId} />
            <input type="hidden" name="isUpvote" value="false" />
            <Button
              variant="outline"
              size="sm"
              type="submit"
              className="text-destructive"
            >
              <ThumbsDown data-icon="inline-start" />
              {comment.downvotes || 0}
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
                  <Avatar className="size-6">
                    <AvatarImage
                      src={`https://i.pravatar.cc/150?u=${reply.userId}`}
                      alt={reply.userId || "User avatar"}
                    />
                    <AvatarFallback>
                      {reply.userId?.charAt(0)?.toUpperCase() || "U"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col gap-0.5">
                    <p className="text-xs font-medium">{reply.userId}</p>
                    <p className="text-sm text-muted-foreground">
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
