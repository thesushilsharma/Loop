"use client";

import { useForm } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { z } from "zod";
import { postDiscussion } from "@/app/actions/postDiscussion";
import { TopicChipSelector } from "@/components/topic-chip-selector";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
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
import { authClient } from "@/lib/auth/client";
import { splitUserName } from "@/lib/auth/types";
import { CAMPUS_TOPIC_IDS, type CampusTopicId } from "@/lib/campus-topics";
import { toFieldErrors } from "@/lib/form-utils";
import { getInitials } from "@/lib/utils";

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

  const { firstName, lastName } = splitUserName(user?.name);
  const initials = getInitials(firstName, lastName, user?.email ?? undefined);
  const authorHandle =
    user?.email?.split("@")[0]?.trim() || user?.name?.trim() || "student";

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
        <Card className="gap-0 overflow-hidden py-0">
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 border-b border-border/60 px-5 py-3.5">
            <div className="flex min-w-0 flex-1 items-center gap-2.5">
              <Avatar className="size-8 shrink-0">
                <AvatarImage
                  src={user?.image ?? undefined}
                  alt={user?.name || authorHandle}
                  referrerPolicy="no-referrer"
                />
                <AvatarFallback className="text-xs font-semibold">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <span
                dir="auto"
                className="min-w-0 truncate text-sm font-medium text-foreground"
              >
                @{authorHandle}
              </span>
            </div>
            <span className="hidden shrink-0 text-xs text-muted-foreground sm:inline">
              Ask a question or kick off a thread
            </span>
          </CardHeader>

          <CardContent className="px-5 py-4">
            <FieldGroup className="gap-2">
              <form.Field name="title">
                {(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid;

                  return (
                    <Field
                      data-invalid={isInvalid || undefined}
                      className="min-w-0 gap-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <FieldLabel htmlFor="discussion-title">
                          Title
                        </FieldLabel>
                        <span className="text-xs text-muted-foreground tabular-nums">
                          {field.state.value.length}/{MAX_TITLE_LENGTH}
                        </span>
                      </div>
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
                            onChange={(event) =>
                              field.handleChange(event.target.value)
                            }
                            disabled={isSubmitting}
                            aria-invalid={isInvalid}
                          />
                        )}
                      </form.Subscribe>
                      <div className="min-h-5">
                        {isInvalid && (
                          <FieldError
                            errors={toFieldErrors(field.state.meta.errors)}
                            className="text-xs leading-5 wrap-anywhere"
                          />
                        )}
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
                      <div className="flex items-center justify-between gap-2">
                        <FieldLabel htmlFor="discussion-content">
                          Details
                        </FieldLabel>
                        <span className="text-xs text-muted-foreground tabular-nums">
                          {field.state.value.length}/{MAX_DETAILS_LENGTH}
                        </span>
                      </div>
                      <form.Subscribe selector={(state) => state.isSubmitting}>
                        {(isSubmitting) => (
                          <Textarea
                            id="discussion-content"
                            name={field.name}
                            rows={3}
                            maxLength={MAX_DETAILS_LENGTH}
                            value={field.state.value}
                            onBlur={field.handleBlur}
                            onChange={(event) =>
                              field.handleChange(event.target.value)
                            }
                            placeholder="What's on your mind…"
                            disabled={isSubmitting}
                            aria-invalid={isInvalid}
                            className="min-h-24 resize-none"
                          />
                        )}
                      </form.Subscribe>
                      <div className="min-h-5">
                        {isInvalid && (
                          <FieldError
                            errors={toFieldErrors(field.state.meta.errors)}
                            className="text-xs leading-5 wrap-anywhere"
                          />
                        )}
                      </div>
                    </Field>
                  );
                }}
              </form.Field>

              <form.Field name="topic">
                {(field) => (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-medium text-muted-foreground">
                      Topic (optional)
                    </span>
                    <form.Subscribe selector={(state) => state.isSubmitting}>
                      {(isSubmitting) => (
                        <TopicChipSelector
                          label="Discussion topic"
                          selectedTopic={field.state.value}
                          onSelectTopic={(topic) => field.handleChange(topic)}
                          disabled={isSubmitting}
                        />
                      )}
                    </form.Subscribe>
                  </div>
                )}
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
            </FieldGroup>
          </CardContent>

          <CardFooter className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 bg-muted/20 px-5 py-3">
            <span className="text-xs text-muted-foreground">
              Share questions, profs, or campus tips.
            </span>

            <form.Subscribe selector={(state) => state.isSubmitting}>
              {(isSubmitting) => (
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="rounded-full px-5"
                >
                  <span className="grid items-center">
                    <span
                      className={
                        isSubmitting
                          ? "invisible col-start-1 row-start-1 inline-flex items-center justify-center opacity-0 transition-opacity duration-150 ease-out"
                          : "visible col-start-1 row-start-1 inline-flex items-center justify-center opacity-100 transition-opacity duration-150 ease-out"
                      }
                    >
                      Post Discussion
                    </span>
                    <span
                      aria-hidden={!isSubmitting}
                      className={
                        isSubmitting
                          ? "visible col-start-1 row-start-1 inline-flex items-center justify-center gap-2 opacity-100 transition-opacity duration-150 ease-out"
                          : "invisible col-start-1 row-start-1 inline-flex items-center justify-center gap-2 opacity-0 transition-opacity duration-150 ease-out"
                      }
                    >
                      <Spinner aria-hidden="true" />
                      Posting…
                    </span>
                  </span>
                </Button>
              )}
            </form.Subscribe>
          </CardFooter>
        </Card>
      </form>
    </section>
  );
}
