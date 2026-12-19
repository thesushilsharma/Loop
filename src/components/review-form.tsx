"use client";

import { useForm } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { z } from "zod";
import { submitReview } from "@/app/actions/reviews";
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
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { authClient } from "@/lib/auth/client";
import { splitUserName } from "@/lib/auth/types";
import { CAMPUS_TOPIC_IDS, type CampusTopicId } from "@/lib/campus-topics";
import { toFieldErrors } from "@/lib/form-utils";
import { SENTIMENT_TIERS } from "@/lib/sentiment-tiers";
import { cn, getInitials } from "@/lib/utils";

const MAX_REVIEW_LENGTH = 2000;

const reviewSchema = z.object({
  rating: z.number().min(1, "Select a verdict pill before posting").max(5),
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
      rating: 0,
      topic: null as CampusTopicId | null,
      content: "",
    },
    validators: {
      onSubmit: reviewSchema,
    },
    onSubmit: async ({ value }) => {
      if (!user) return;
      setSubmitResult(null);

      const formData = new FormData();
      formData.append("universityId", universityId);
      formData.append("rating", String(value.rating));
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

  const { firstName, lastName } = splitUserName(user.name);
  const initials = getInitials(firstName, lastName, user.email ?? undefined);
  const authorHandle =
    user.email?.split("@")[0] || user.name?.trim() || "student";

  return (
    <section
      aria-labelledby="write-review-heading"
      className="flex flex-col gap-3"
    >
      <h2
        id="write-review-heading"
        className="text-lg font-semibold tracking-tight text-foreground"
      >
        Write a Review
      </h2>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          void form.handleSubmit();
        }}
      >
        <Card className="gap-0 overflow-hidden py-0">
          <CardHeader className="flex flex-col gap-3 border-b border-border/60 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 flex-1 items-center gap-2.5">
              <Avatar className="size-8 shrink-0">
                <AvatarImage
                  src={user.image ?? undefined}
                  alt={user.name || authorHandle}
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

            <form.Field name="rating">
              {(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid;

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
                        <fieldset
                          aria-labelledby="review-verdict-label"
                          aria-invalid={isInvalid}
                          className="m-0 grid w-full grid-cols-2 items-center gap-1 rounded-2xl border border-border/80 bg-muted/40 p-1 sm:inline-flex sm:w-auto sm:flex-nowrap sm:rounded-full"
                        >
                          {SENTIMENT_TIERS.map((tier) => {
                            const isSelected =
                              field.state.value === tier.ratingValue;

                            return (
                              <label
                                key={tier.id}
                                className={cn(
                                  "flex-1 cursor-pointer rounded-full px-3 py-1 text-center text-xs font-medium whitespace-nowrap transition-[color,background-color,box-shadow,transform] duration-150 ease-out select-none has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring active:scale-[0.97] sm:flex-none",
                                  isSelected
                                    ? tier.pillActiveClass
                                    : "text-muted-foreground hover:text-foreground",
                                  isSubmitting &&
                                    "pointer-events-none opacity-50",
                                )}
                              >
                                <input
                                  type="radio"
                                  name={field.name}
                                  value={tier.ratingValue}
                                  checked={isSelected}
                                  disabled={isSubmitting}
                                  onBlur={field.handleBlur}
                                  onChange={() =>
                                    field.handleChange(tier.ratingValue)
                                  }
                                  className="sr-only"
                                />
                                {tier.label}
                              </label>
                            );
                          })}
                        </fieldset>
                      )}
                    </form.Subscribe>
                  </Field>
                );
              }}
            </form.Field>
          </CardHeader>

          <CardContent className="px-5 py-3">
            <FieldGroup className="gap-2">
              <form.Field name="content">
                {(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid;

                  return (
                    <Field data-invalid={isInvalid || undefined}>
                      <FieldLabel htmlFor="review-content" className="sr-only">
                        Review details
                      </FieldLabel>
                      <form.Subscribe selector={(state) => state.isSubmitting}>
                        {(isSubmitting) => (
                          <Textarea
                            id="review-content"
                            name={field.name}
                            value={field.state.value}
                            onBlur={field.handleBlur}
                            onChange={(event) =>
                              field.handleChange(event.target.value)
                            }
                            rows={3}
                            maxLength={MAX_REVIEW_LENGTH}
                            placeholder="Write your review here…"
                            disabled={isSubmitting}
                            aria-invalid={isInvalid}
                            className="min-h-20 resize-none border-0 bg-transparent px-0 py-1 shadow-none focus-visible:ring-0"
                          />
                        )}
                      </form.Subscribe>
                      <form.Subscribe
                        selector={(state) => ({
                          ratingMeta: state.fieldMeta.rating,
                        })}
                      >
                        {({ ratingMeta }) => {
                          const isRatingInvalid =
                            ratingMeta?.isTouched && !ratingMeta?.isValid;
                          const activeErrors = isInvalid
                            ? toFieldErrors(field.state.meta.errors)
                            : isRatingInvalid
                              ? toFieldErrors(ratingMeta?.errors)
                              : null;

                          return (
                            <div className="flex min-h-5 items-center justify-between gap-3">
                              {activeErrors ? (
                                <FieldError
                                  errors={activeErrors}
                                  className="text-xs leading-5"
                                />
                              ) : (
                                <span className="text-xs leading-5 text-muted-foreground">
                                  Pick a verdict & share details.
                                </span>
                              )}
                              <span className="shrink-0 text-xs leading-5 text-muted-foreground tabular-nums">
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
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <span className="text-xs font-medium text-muted-foreground">
                      Topic (optional)
                    </span>
                    <form.Subscribe selector={(state) => state.isSubmitting}>
                      {(isSubmitting) => (
                        <TopicChipSelector
                          label="Review topic"
                          selectedTopic={field.state.value}
                          onSelectTopic={(topic) => field.handleChange(topic)}
                          disabled={isSubmitting}
                        />
                      )}
                    </form.Subscribe>
                  </div>
                )}
              </form.Field>

              {submitResult?.error && (
                <Alert variant="destructive" aria-live="polite">
                  <AlertCircle aria-hidden="true" />
                  <AlertDescription>{submitResult.error}</AlertDescription>
                </Alert>
              )}

              {submitResult?.success && submitResult.message && (
                <Alert aria-live="polite">
                  <CheckCircle2 className="text-success" aria-hidden="true" />
                  <AlertDescription>{submitResult.message}</AlertDescription>
                </Alert>
              )}
            </FieldGroup>
          </CardContent>

          <CardFooter className="justify-end border-t border-border/60 bg-muted/20 px-5 py-3">
            <form.Subscribe selector={(state) => state.isSubmitting}>
              {(isSubmitting) => (
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="rounded-full"
                >
                  <span className="grid items-center">
                    <span
                      className={cn(
                        "col-start-1 row-start-1 inline-flex items-center justify-center transition-opacity duration-150 ease-out",
                        isSubmitting
                          ? "invisible opacity-0"
                          : "visible opacity-100",
                      )}
                    >
                      Post
                    </span>
                    <span
                      aria-hidden={!isSubmitting}
                      className={cn(
                        "col-start-1 row-start-1 inline-flex items-center justify-center gap-2 transition-opacity duration-150 ease-out",
                        isSubmitting
                          ? "visible opacity-100"
                          : "invisible opacity-0",
                      )}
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
