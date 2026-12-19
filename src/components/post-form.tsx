"use client";

import { useForm } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { z } from "zod";
import { postDiscussion } from "@/app/actions/postDiscussion";
import {
  ComposerAuthor,
  ComposerCard,
  ComposerStatusAlert,
  ComposerSubmitFooter,
  ComposerTopicField,
} from "@/components/composer-shell";
import { Button } from "@/components/ui/button";
import { CardContent, CardHeader } from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { authClient } from "@/lib/auth/client";
import { CAMPUS_TOPIC_IDS, type CampusTopicId } from "@/lib/campus-topics";
import {
  getCharCountToneClass,
  isSubmitShortcut,
  toFieldErrors,
} from "@/lib/form-utils";
import { cn } from "@/lib/utils";

const MAX_TITLE_LENGTH = 200;
const MAX_DETAILS_LENGTH = 2000;

const discussionSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required")
    .max(
      MAX_TITLE_LENGTH,
      `Title must be ${MAX_TITLE_LENGTH} characters or less`,
    ),
  topic: z.enum(CAMPUS_TOPIC_IDS).nullable(),
  content: z
    .string()
    .trim()
    .min(1, "Details are required")
    .max(
      MAX_DETAILS_LENGTH,
      `Details must be ${MAX_DETAILS_LENGTH} characters or less`,
    ),
});

type PostFormResult = {
  success: boolean;
  message: string;
};

export function PostForm({ universityId }: { universityId: string }) {
  const { data: session } = authClient.useSession();
  const user = session?.user ?? null;
  const queryClient = useQueryClient();
  const [submitResult, setSubmitResult] = useState<PostFormResult | null>(null);

  const form = useForm({
    defaultValues: {
      title: "",
      topic: null as CampusTopicId | null,
      content: "",
    },
    validators: {
      onSubmit: discussionSchema,
    },
    onSubmit: async ({ value }) => {
      if (!user) return;
      setSubmitResult(null);

      const formData = new FormData();
      formData.append("universityId", universityId);
      formData.append("title", value.title.trim());
      if (value.topic) {
        formData.append("topic", value.topic);
      }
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

  if (!user) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyTitle>Sign in to start a discussion</EmptyTitle>
          <EmptyDescription>
            Ask a question or share campus tips with fellow students.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button
            render={<Link href="/auth/sign-in">Sign In</Link>}
            nativeButton={false}
          />
        </EmptyContent>
      </Empty>
    );
  }

  return (
    <section
      aria-labelledby="start-discussion-heading"
      className="flex flex-col gap-3"
    >
      <h2
        id="start-discussion-heading"
        className="text-lg font-semibold tracking-tight text-foreground"
      >
        Start a Discussion
      </h2>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          void form.handleSubmit();
        }}
      >
        <ComposerCard>
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-muted/25 px-5 py-3.5">
            <ComposerAuthor user={user} />
            <span className="hidden shrink-0 text-xs text-muted-foreground sm:inline">
              Ask a question or kick off a thread
            </span>
          </CardHeader>

          <CardContent className="px-5 py-4">
            <FieldGroup className="gap-3.5">
              <form.Field name="title">
                {(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid;

                  return (
                    <Field
                      data-invalid={isInvalid || undefined}
                      className="min-w-0 gap-1.5"
                    >
                      <FieldLabel htmlFor="discussion-title">Title</FieldLabel>
                      <form.Subscribe selector={(state) => state.isSubmitting}>
                        {(isSubmitting) => (
                          <Input
                            id="discussion-title"
                            name={field.name}
                            autoComplete="off"
                            maxLength={MAX_TITLE_LENGTH}
                            placeholder="Discussion title…"
                            value={field.state.value}
                            onBlur={field.handleBlur}
                            onChange={(event) => {
                              if (submitResult) setSubmitResult(null);
                              field.handleChange(event.target.value);
                            }}
                            disabled={isSubmitting}
                            aria-invalid={isInvalid}
                          />
                        )}
                      </form.Subscribe>
                      <div className="flex min-h-5 items-center justify-between gap-3">
                        {isInvalid ? (
                          <FieldError
                            errors={toFieldErrors(field.state.meta.errors)}
                            className="text-xs leading-5 wrap-anywhere"
                          />
                        ) : (
                          <span className="text-xs leading-5 text-muted-foreground">
                            One clear line classmates can scan quickly.
                          </span>
                        )}
                        <span
                          className={cn(
                            "shrink-0 text-xs leading-5 tabular-nums transition-colors duration-150 ease-out",
                            getCharCountToneClass(
                              field.state.value.length,
                              MAX_TITLE_LENGTH,
                            ),
                          )}
                        >
                          {field.state.value.length}/{MAX_TITLE_LENGTH}
                        </span>
                      </div>
                    </Field>
                  );
                }}
              </form.Field>

              <form.Field name="content">
                {(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid;

                  return (
                    <Field
                      data-invalid={isInvalid || undefined}
                      className="min-w-0 gap-1.5"
                    >
                      <FieldLabel htmlFor="discussion-content">
                        Details
                      </FieldLabel>
                      <form.Subscribe selector={(state) => state.isSubmitting}>
                        {(isSubmitting) => (
                          <Textarea
                            id="discussion-content"
                            name={field.name}
                            rows={3}
                            maxLength={MAX_DETAILS_LENGTH}
                            value={field.state.value}
                            onBlur={field.handleBlur}
                            onChange={(event) => {
                              if (submitResult) setSubmitResult(null);
                              field.handleChange(event.target.value);
                            }}
                            onKeyDown={(event) => {
                              if (isSubmitShortcut(event) && !isSubmitting) {
                                event.preventDefault();
                                void form.handleSubmit();
                              }
                            }}
                            placeholder="What's on your mind…"
                            disabled={isSubmitting}
                            aria-invalid={isInvalid}
                            className="min-h-24 resize-none leading-relaxed"
                          />
                        )}
                      </form.Subscribe>
                      <div className="flex min-h-5 items-center justify-between gap-3">
                        {isInvalid ? (
                          <FieldError
                            errors={toFieldErrors(field.state.meta.errors)}
                            className="text-xs leading-5 wrap-anywhere"
                          />
                        ) : (
                          <span className="text-xs leading-5 text-muted-foreground">
                            Add courses, profs, or campus context.
                          </span>
                        )}
                        <span
                          className={cn(
                            "shrink-0 text-xs leading-5 tabular-nums transition-colors duration-150 ease-out",
                            getCharCountToneClass(
                              field.state.value.length,
                              MAX_DETAILS_LENGTH,
                            ),
                          )}
                        >
                          {field.state.value.length}/{MAX_DETAILS_LENGTH}
                        </span>
                      </div>
                    </Field>
                  );
                }}
              </form.Field>

              <form.Field name="topic">
                {(field) => (
                  <form.Subscribe selector={(state) => state.isSubmitting}>
                    {(isSubmitting) => (
                      <ComposerTopicField
                        label="Discussion topic"
                        selectedTopic={field.state.value}
                        onSelectTopic={(topic) => {
                          if (submitResult) setSubmitResult(null);
                          field.handleChange(topic);
                        }}
                        disabled={isSubmitting}
                      />
                    )}
                  </form.Subscribe>
                )}
              </form.Field>

              {submitResult?.message && (
                <ComposerStatusAlert
                  variant={submitResult.success ? "success" : "error"}
                  message={submitResult.message}
                />
              )}
            </FieldGroup>
          </CardContent>

          <form.Subscribe selector={(state) => state.isSubmitting}>
            {(isSubmitting) => (
              <ComposerSubmitFooter
                hint="Share questions, profs, or campus tips."
                submitLabel="Post Discussion"
                isSubmitting={isSubmitting}
              />
            )}
          </form.Subscribe>
        </ComposerCard>
      </form>
    </section>
  );
}
