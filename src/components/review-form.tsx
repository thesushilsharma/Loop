"use client";

import { useForm } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { z } from "zod";
import { submitReview } from "@/app/actions/reviews";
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
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { authClient } from "@/lib/auth/client";
import { CAMPUS_TOPIC_IDS, type CampusTopicId } from "@/lib/campus-topics";
import {
  getCharCountToneClass,
  isSubmitShortcut,
  toFieldErrors,
} from "@/lib/form-utils";
import {
  SENTIMENT_TIER_IDS,
  SENTIMENT_TIER_MAP,
  SENTIMENT_TIERS,
  type SentimentTierId,
} from "@/lib/sentiment-tiers";
import { cn } from "@/lib/utils";

const MAX_REVIEW_LENGTH = 2000;

const reviewSchema = z.object({
  verdict: z.enum(SENTIMENT_TIER_IDS, {
    message: "Select a verdict pill before posting",
  }),
  topic: z.enum(CAMPUS_TOPIC_IDS).nullable(),
  content: z
    .string()
    .trim()
    .min(1, "Review content cannot be empty")
    .max(
      MAX_REVIEW_LENGTH,
      `Review must be ${MAX_REVIEW_LENGTH} characters or less`,
    ),
});

type ReviewFormResult = {
  success: boolean;
  message: string;
  error?: string;
};

export function ReviewForm({ universityId }: { universityId: string }) {
  const { data: session } = authClient.useSession();
  const user = session?.user ?? null;
  const queryClient = useQueryClient();
  const [submitResult, setSubmitResult] = useState<ReviewFormResult | null>(
    null,
  );

  const form = useForm({
    defaultValues: {
      verdict: "" as SentimentTierId | "",
      topic: null as CampusTopicId | null,
      content: "",
    },
    validators: {
      onSubmit: reviewSchema,
    },
    onSubmit: async ({ value }) => {
      if (!user || !value.verdict) return;
      setSubmitResult(null);

      const formData = new FormData();
      formData.append("universityId", universityId);
      formData.append("verdict", value.verdict);
      if (value.topic) {
        formData.append("topic", value.topic);
      }
      formData.append("content", value.content);

      const result = await submitReview(
        { success: false, message: "" },
        formData,
      );
      setSubmitResult(result);

      if (result.success) {
        form.reset();
        await queryClient.invalidateQueries({
          queryKey: ["reviews", universityId],
        });
      }
    },
  });

  if (!user) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyTitle>Sign in to leave a review</EmptyTitle>
          <EmptyDescription>
            Share your authentic student experience to help others decide.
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
      aria-labelledby="write-review-heading"
      className="flex flex-col gap-3"
    >
      <div className="flex flex-col gap-0.5">
        <h2
          id="write-review-heading"
          className="text-lg font-semibold tracking-tight text-foreground"
        >
          Share your reviews
        </h2>
        <p className="text-sm text-muted-foreground">
          Rate, review and share your thoughts with the community
        </p>
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          void form.handleSubmit();
        }}
      >
        <ComposerCard className="focus-within:border-ring/60 focus-within:ring-3 focus-within:ring-ring/15">
          <CardHeader className="flex flex-col gap-3 border-b border-border/60 bg-muted/25 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
            <ComposerAuthor user={user} />

            <form.Field name="verdict">
              {(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid;
                const selectedTier = field.state.value
                  ? SENTIMENT_TIER_MAP[field.state.value]
                  : undefined;

                return (
                  <Field
                    data-invalid={isInvalid || undefined}
                    className="w-full shrink-0 gap-1 sm:w-auto"
                  >
                    <FieldLabel id="review-verdict-label" className="sr-only">
                      Campus Verdict
                    </FieldLabel>
                    <form.Subscribe selector={(state) => state.isSubmitting}>
                      {(isSubmitting) => (
                        <ToggleGroup
                          aria-labelledby="review-verdict-label"
                          aria-invalid={isInvalid}
                          variant="plain"
                          multiple={false}
                          disabled={isSubmitting}
                          value={selectedTier ? [selectedTier.id] : []}
                          onValueChange={(nextValues) => {
                            if (submitResult) setSubmitResult(null);
                            const nextId = nextValues[0] as
                              | SentimentTierId
                              | undefined;
                            field.handleChange(nextId ?? "");
                          }}
                          className={cn(
                            "grid w-full grid-cols-2 items-center gap-1 rounded-2xl border border-border/80 bg-background/90 p-1 shadow-2xs transition-[border-color,box-shadow] duration-150 ease-out sm:inline-flex sm:w-auto sm:flex-nowrap sm:rounded-full",
                            isInvalid &&
                              "border-destructive/60 ring-3 ring-destructive/15",
                          )}
                        >
                          {SENTIMENT_TIERS.map((tier) => {
                            const isSelected = selectedTier?.id === tier.id;

                            return (
                              <ToggleGroupItem
                                key={tier.id}
                                value={tier.id}
                                size="sm"
                                onBlur={field.handleBlur}
                                className={cn(
                                  "flex-1 justify-center rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap sm:flex-none",
                                  isSelected
                                    ? tier.pillActiveClass
                                    : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                                )}
                              >
                                <span
                                  aria-hidden="true"
                                  className={cn(
                                    "size-1.5 shrink-0 rounded-full transition-colors duration-150 ease-out",
                                    isSelected
                                      ? "bg-current opacity-90"
                                      : tier.dotClass,
                                  )}
                                />
                                <span>{tier.label}</span>
                              </ToggleGroupItem>
                            );
                          })}
                        </ToggleGroup>
                      )}
                    </form.Subscribe>
                  </Field>
                );
              }}
            </form.Field>
          </CardHeader>

          <CardContent className="px-5 py-3.5">
            <FieldGroup className="gap-3">
              <form.Field name="content">
                {(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid;

                  return (
                    <Field
                      data-invalid={isInvalid || undefined}
                      className="gap-1.5"
                    >
                      <FieldLabel htmlFor="review-content" className="sr-only">
                        Review details
                      </FieldLabel>
                      <form.Subscribe selector={(state) => state.isSubmitting}>
                        {(isSubmitting) => (
                          <textarea
                            id="review-content"
                            name={field.name}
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
                            rows={3}
                            maxLength={MAX_REVIEW_LENGTH}
                            placeholder="Write your review here…"
                            disabled={isSubmitting}
                            aria-invalid={isInvalid}
                            className="flex min-h-24 w-full resize-none bg-transparent px-0 py-1 text-base leading-relaxed text-foreground outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
                          />
                        )}
                      </form.Subscribe>
                      <form.Subscribe
                        selector={(state) => ({
                          verdictMeta: state.fieldMeta.verdict,
                          verdictValue: state.values.verdict,
                        })}
                      >
                        {({ verdictMeta, verdictValue }) => {
                          const isVerdictInvalid =
                            verdictMeta?.isTouched && !verdictMeta?.isValid;
                          const activeErrors = isInvalid
                            ? toFieldErrors(field.state.meta.errors)
                            : isVerdictInvalid
                              ? toFieldErrors(verdictMeta?.errors)
                              : null;
                          const selectedTier = verdictValue
                            ? SENTIMENT_TIER_MAP[verdictValue]
                            : undefined;

                          return (
                            <div className="flex min-h-5 items-center justify-between gap-3">
                              {activeErrors ? (
                                <FieldError
                                  errors={activeErrors}
                                  className="text-xs leading-5"
                                />
                              ) : selectedTier ? (
                                <span className="inline-flex items-center gap-1.5 text-xs leading-5 text-muted-foreground transition-colors duration-150 ease-out">
                                  <span
                                    aria-hidden="true"
                                    className={cn(
                                      "size-1.5 shrink-0 rounded-full",
                                      selectedTier.dotClass,
                                    )}
                                  />
                                  <span className="font-medium text-foreground">
                                    {selectedTier.label}
                                  </span>
                                  <span>— share what stood out.</span>
                                </span>
                              ) : (
                                <span className="text-xs leading-5 text-muted-foreground">
                                  Pick a verdict & share details.
                                </span>
                              )}
                              <span
                                className={cn(
                                  "shrink-0 text-xs leading-5 tabular-nums transition-colors duration-150 ease-out",
                                  getCharCountToneClass(
                                    field.state.value.length,
                                    MAX_REVIEW_LENGTH,
                                  ),
                                )}
                              >
                                {field.state.value.length}/{MAX_REVIEW_LENGTH}
                              </span>
                            </div>
                          );
                        }}
                      </form.Subscribe>
                    </Field>
                  );
                }}
              </form.Field>

              <form.Field name="topic">
                {(field) => (
                  <form.Subscribe selector={(state) => state.isSubmitting}>
                    {(isSubmitting) => (
                      <ComposerTopicField
                        label="Review topic"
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

              {submitResult?.error && (
                <ComposerStatusAlert
                  variant="error"
                  message={submitResult.error}
                />
              )}

              {submitResult?.success && submitResult.message && (
                <ComposerStatusAlert
                  variant="success"
                  message={submitResult.message}
                />
              )}
            </FieldGroup>
          </CardContent>

          <form.Subscribe selector={(state) => state.isSubmitting}>
            {(isSubmitting) => (
              <ComposerSubmitFooter
                hint="Honest, constructive campus feedback."
                submitLabel="Post"
                isSubmitting={isSubmitting}
              />
            )}
          </form.Subscribe>
        </ComposerCard>
      </form>
    </section>
  );
}
