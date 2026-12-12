"use client";

import { useQueryClient } from "@tanstack/react-query";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { useActionState, useEffect, useState } from "react";
import { postDiscussion } from "@/app/actions/postDiscussion";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";

type PostFormResult = {
  success: boolean;
  message: string;
};

export function PostForm({ universityId }: { universityId: string }) {
  const queryClient = useQueryClient();
  const initialState: PostFormResult = { success: false, message: "" };

  const [formState, formAction, isPending] = useActionState<
    PostFormResult,
    FormData
  >(postDiscussion, initialState);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  useEffect(() => {
    if (formState?.success) {
      setTitle("");
      setContent("");
      queryClient.invalidateQueries({
        queryKey: ["discussions", universityId],
      });
    }
  }, [formState, queryClient, universityId]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Start a Discussion</CardTitle>
        <CardDescription>
          Ask a question or kick off a thread with other students.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form action={formAction}>
          <input type="hidden" name="universityId" value={universityId} />
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="discussion-title">Title</FieldLabel>
              <Input
                id="discussion-title"
                name="title"
                autoComplete="off"
                maxLength={200}
                placeholder="Discussion title…"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                disabled={isPending}
                required
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="discussion-content">Details</FieldLabel>
              <Textarea
                id="discussion-content"
                name="content"
                rows={3}
                maxLength={2000}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="What's on your mind…"
                disabled={isPending}
                required
              />
            </Field>

            {formState?.message && (
              <Alert
                aria-live="polite"
                variant={formState.success ? "default" : "destructive"}
              >
                {formState.success ? (
                  <CheckCircle2 className="text-success" aria-hidden="true" />
                ) : (
                  <AlertCircle aria-hidden="true" />
                )}
                <AlertDescription>{formState.message}</AlertDescription>
              </Alert>
            )}

            <div>
              <Button type="submit" disabled={isPending}>
                {isPending ? (
                  <>
                    <Spinner data-icon="inline-start" />
                    Posting…
                  </>
                ) : (
                  "Post Discussion"
                )}
              </Button>
            </div>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}
