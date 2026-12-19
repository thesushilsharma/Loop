"use client";

import { useForm } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { z } from "zod";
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
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { toFieldErrors } from "@/lib/form-utils";

const discussionSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required")
    .max(200, "Title must be 200 characters or less"),
  content: z
    .string()
    .trim()
    .min(1, "Details are required")
    .max(2000, "Details must be 2000 characters or less"),
});

type PostFormResult = {
  success: boolean;
  message: string;
};

export function PostForm({ universityId }: { universityId: string }) {
  const queryClient = useQueryClient();
  const [submitResult, setSubmitResult] = useState<PostFormResult | null>(null);

  const form = useForm({
    defaultValues: {
      title: "",
      content: "",
    },
    validators: {
      onSubmit: discussionSchema,
    },
    onSubmit: async ({ value }) => {
      setSubmitResult(null);

      const formData = new FormData();
      formData.append("universityId", universityId);
      formData.append("title", value.title.trim());
      formData.append("content", value.content.trim());

      const result = await postDiscussion(undefined, formData);
      setSubmitResult(result);

      if (result.success) {
        form.reset();
        await queryClient.invalidateQueries({
          queryKey: ["discussions", universityId],
        });
      }
    },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Start a Discussion</CardTitle>
        <CardDescription>
          Ask a question or kick off a thread with other students.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void form.handleSubmit();
          }}
        >
          <FieldGroup>
            <form.Field name="title">
              {(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid;

                return (
                  <Field data-invalid={isInvalid || undefined}>
                    <FieldLabel htmlFor="discussion-title">Title</FieldLabel>
                    <form.Subscribe selector={(state) => state.isSubmitting}>
                      {(isSubmitting) => (
                        <Input
                          id="discussion-title"
                          name={field.name}
                          autoComplete="off"
                          maxLength={200}
                          placeholder="Discussion title…"
                          value={field.state.value}
                          onBlur={field.handleBlur}
                          onChange={(event) =>
                            field.handleChange(event.target.value)
                          }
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
                );
              }}
            </form.Field>

            <form.Field name="content">
              {(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid;

                return (
                  <Field data-invalid={isInvalid || undefined}>
                    <FieldLabel htmlFor="discussion-content">
                      Details
                    </FieldLabel>
                    <form.Subscribe selector={(state) => state.isSubmitting}>
                      {(isSubmitting) => (
                        <Textarea
                          id="discussion-content"
                          name={field.name}
                          rows={3}
                          maxLength={2000}
                          value={field.state.value}
                          onBlur={field.handleBlur}
                          onChange={(event) =>
                            field.handleChange(event.target.value)
                          }
                          placeholder="What's on your mind…"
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
                );
              }}
            </form.Field>

            {submitResult?.message && (
              <Alert
                aria-live="polite"
                variant={submitResult.success ? "default" : "destructive"}
              >
                {submitResult.success ? (
                  <CheckCircle2 className="text-success" aria-hidden="true" />
                ) : (
                  <AlertCircle aria-hidden="true" />
                )}
                <AlertDescription>{submitResult.message}</AlertDescription>
              </Alert>
            )}

            <form.Subscribe selector={(state) => state.isSubmitting}>
              {(isSubmitting) => (
                <div>
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? (
                      <>
                        <Spinner data-icon="inline-start" />
                        Posting…
                      </>
                    ) : (
                      "Post Discussion"
                    )}
                  </Button>
                </div>
              )}
            </form.Subscribe>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}
