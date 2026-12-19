"use client";

import { useForm } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { AlertCircle, CheckCircle2, Star } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { z } from "zod";
import { submitReview } from "@/app/actions/reviews";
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
import { toFieldErrors } from "@/lib/form-utils";
import { cn } from "@/lib/utils";

const reviewSchema = z.object({
  rating: z.number().min(1, "Please select a rating").max(5),
  content: z
    .string()
    .trim()
    .min(1, "Review content cannot be empty")
    .max(2000, "Review must be 2000 characters or less"),
});

type ReviewFormResult = {
  success: boolean;
  message: string;
  error?: string;
};

const RATING_LABELS: Record<number, string> = {
  1: "Poor",
  2: "Below Average",
  3: "Average",
  4: "Good",
  5: "Excellent",
};

export function ReviewForm({ universityId }: { universityId: string }) {
  const { data: session } = authClient.useSession();
  const user = session?.user ?? null;
  const queryClient = useQueryClient();
  const [hoverRating, setHoverRating] = useState(0);
  const [submitResult, setSubmitResult] = useState<ReviewFormResult | null>(
    null,
  );

  const form = useForm({
    defaultValues: {
      rating: 0,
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
      formData.append("content", value.content);

      const result = await submitReview(
        { success: false, message: "" },
        formData,
      );
      setSubmitResult(result);

      if (result.success) {
        form.reset();
        setHoverRating(0);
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
    <Card>
      <CardHeader>
        <CardTitle>Write a Review</CardTitle>
        <CardDescription>
          Rate this university and share what stood out about your experience.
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
            <form.Field name="rating">
              {(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid;
                const displayRating = hoverRating || field.state.value;

                return (
                  <Field data-invalid={isInvalid || undefined}>
                    <FieldLabel id="review-rating-label">Rating</FieldLabel>
                    <form.Subscribe selector={(state) => state.isSubmitting}>
                      {(isSubmitting) => (
                        <div className="flex flex-wrap items-center gap-3 pt-1">
                          <fieldset
                            aria-labelledby="review-rating-label"
                            aria-invalid={isInvalid}
                            className="m-0 flex items-center gap-1 border-0 p-0"
                            onMouseLeave={() => setHoverRating(0)}
                          >
                            {[1, 2, 3, 4, 5].map((star) => {
                              const isSelected = field.state.value === star;
                              const isFilled = star <= displayRating;
                              return (
                                <label
                                  key={star}
                                  onMouseEnter={() => setHoverRating(star)}
                                  className={cn(
                                    "cursor-pointer rounded-md p-1.5 transition-transform duration-150 ease-[var(--ease-out)] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring active:scale-95",
                                    isSubmitting
                                      ? "pointer-events-none opacity-50"
                                      : "hover:scale-110",
                                  )}
                                >
                                  <input
                                    type="radio"
                                    name={field.name}
                                    value={star}
                                    checked={isSelected}
                                    disabled={isSubmitting}
                                    onBlur={field.handleBlur}
                                    onChange={() => field.handleChange(star)}
                                    aria-label={`${star} ${star === 1 ? "star" : "stars"} — ${RATING_LABELS[star]}`}
                                    className="sr-only"
                                  />
                                  <Star
                                    aria-hidden="true"
                                    className={cn(
                                      "size-6 transition-colors duration-150",
                                      isFilled
                                        ? "fill-warning text-warning"
                                        : "text-muted-foreground/35",
                                    )}
                                  />
                                </label>
                              );
                            })}
                          </fieldset>
                          <span
                            aria-live="polite"
                            className={cn(
                              "text-sm font-medium tabular-nums",
                              displayRating > 0
                                ? "text-foreground"
                                : "text-muted-foreground",
                            )}
                          >
                            {displayRating > 0
                              ? `${displayRating}/5 — ${RATING_LABELS[displayRating]}`
                              : "Select 1 to 5 stars"}
                          </span>
                        </div>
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
                    <FieldLabel htmlFor="review-content">Review</FieldLabel>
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
                          rows={4}
                          maxLength={2000}
                          placeholder="Share your experience…"
                          disabled={isSubmitting}
                          aria-invalid={isInvalid}
                        />
                      )}
                    </form.Subscribe>
                    <div className="flex items-center justify-between gap-2">
                      {isInvalid ? (
                        <FieldError
                          errors={toFieldErrors(field.state.meta.errors)}
                        />
                      ) : (
                        <span />
                      )}
                      <span className="text-xs text-muted-foreground tabular-nums">
                        {field.state.value.length}/2000
                      </span>
                    </div>
                  </Field>
                );
              }}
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

            <form.Subscribe selector={(state) => state.isSubmitting}>
              {(isSubmitting) => (
                <div>
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? (
                      <>
                        <Spinner data-icon="inline-start" />
                        Submitting…
                      </>
                    ) : (
                      "Submit Review"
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
