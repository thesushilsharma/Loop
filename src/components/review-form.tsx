"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { AlertCircle, CheckCircle2, Star } from "lucide-react";
import Link from "next/link";
import { useActionState, useEffect, useState, useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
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
import { cn } from "@/lib/utils";

const reviewSchema = z.object({
  rating: z.number().min(1, "Please select a rating").max(5),
  content: z
    .string()
    .trim()
    .min(1, "Review content cannot be empty")
    .max(2000, "Review must be 2000 characters or less"),
});

type ReviewFormValues = z.infer<typeof reviewSchema>;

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
  const [isTransitionPending, startTransition] = useTransition();

  const initialState: ReviewFormResult = { success: false, message: "" };

  const [formState, formAction, isActionPending] = useActionState<
    ReviewFormResult,
    FormData
  >(submitReview, initialState);

  const isPending = isActionPending || isTransitionPending;

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ReviewFormValues>({
    resolver: zodResolver(reviewSchema),
    defaultValues: {
      rating: 0,
      content: "",
    },
  });

  useEffect(() => {
    if (formState?.success) {
      reset({ rating: 0, content: "" });
      queryClient.invalidateQueries({ queryKey: ["reviews", universityId] });
    }
  }, [formState, reset, queryClient, universityId]);

  const onSubmit = (data: ReviewFormValues) => {
    if (!user) return;

    const formData = new FormData();
    formData.append("universityId", universityId);
    formData.append("rating", data.rating.toString());
    formData.append("content", data.content);

    startTransition(() => {
      formAction(formData);
    });
  };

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
        <form onSubmit={handleSubmit(onSubmit)}>
          <FieldGroup>
            <Field data-invalid={!!errors.rating || undefined}>
              <FieldLabel id="review-rating-label">Rating</FieldLabel>
              <Controller
                name="rating"
                control={control}
                render={({ field }) => {
                  const displayRating = hoverRating || field.value;
                  return (
                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <fieldset
                        aria-labelledby="review-rating-label"
                        aria-invalid={!!errors.rating}
                        className="m-0 flex items-center gap-1 border-0 p-0"
                        onMouseLeave={() => setHoverRating(0)}
                      >
                        {[1, 2, 3, 4, 5].map((star) => {
                          const isSelected = field.value === star;
                          const isFilled = star <= displayRating;
                          return (
                            <label
                              key={star}
                              onMouseEnter={() => setHoverRating(star)}
                              className={cn(
                                "cursor-pointer rounded-md p-1.5 transition-transform duration-150 ease-[var(--ease-out)] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring active:scale-95",
                                isPending
                                  ? "pointer-events-none opacity-50"
                                  : "hover:scale-110",
                              )}
                            >
                              <input
                                type="radio"
                                name={field.name}
                                value={star}
                                checked={isSelected}
                                disabled={isPending}
                                onChange={() => field.onChange(star)}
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
                  );
                }}
              />
              <FieldError
                errors={errors.rating ? [errors.rating] : undefined}
              />
            </Field>

            <Field data-invalid={!!errors.content || undefined}>
              <FieldLabel htmlFor="review-content">Review</FieldLabel>
              <Textarea
                id="review-content"
                {...register("content")}
                rows={4}
                maxLength={2000}
                placeholder="Share your experience…"
                disabled={isPending}
                aria-invalid={!!errors.content}
              />
              <FieldError
                errors={errors.content ? [errors.content] : undefined}
              />
            </Field>

            {formState?.error && (
              <Alert variant="destructive" aria-live="polite">
                <AlertCircle aria-hidden="true" />
                <AlertDescription>{formState.error}</AlertDescription>
              </Alert>
            )}

            {formState?.success && formState.message && (
              <Alert aria-live="polite">
                <CheckCircle2 className="text-success" aria-hidden="true" />
                <AlertDescription>{formState.message}</AlertDescription>
              </Alert>
            )}

            <div>
              <Button type="submit" disabled={isPending}>
                {isPending ? (
                  <>
                    <Spinner data-icon="inline-start" />
                    Submitting…
                  </>
                ) : (
                  "Submit Review"
                )}
              </Button>
            </div>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}
