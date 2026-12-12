"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useKindeBrowserClient } from "@kinde-oss/kinde-auth-nextjs";
import { LoginLink } from "@kinde-oss/kinde-auth-nextjs/components";
import { useQueryClient } from "@tanstack/react-query";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { useActionState, useEffect, useTransition } from "react";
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
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";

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

const ratingOptions = [
  { label: "Select a rating", value: null },
  { label: "5 stars — Excellent", value: "5" },
  { label: "4 stars — Very Good", value: "4" },
  { label: "3 stars — Average", value: "3" },
  { label: "2 stars — Below Average", value: "2" },
  { label: "1 star — Poor", value: "1" },
];

export function ReviewForm({ universityId }: { universityId: string }) {
  const { user } = useKindeBrowserClient();
  const queryClient = useQueryClient();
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
    formData.append("authId", user.id);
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
            render={(props) => <LoginLink {...props}>Sign In</LoginLink>}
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
              <FieldLabel htmlFor="review-rating">Rating</FieldLabel>
              <Controller
                name="rating"
                control={control}
                render={({ field }) => (
                  <Select
                    items={ratingOptions}
                    value={field.value ? String(field.value) : null}
                    onValueChange={(value) =>
                      field.onChange(value ? Number(value) : 0)
                    }
                    disabled={isPending}
                  >
                    <SelectTrigger
                      id="review-rating"
                      aria-invalid={!!errors.rating}
                    >
                      <SelectValue placeholder="Select a rating" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {ratingOptions
                          .filter(
                            (
                              option,
                            ): option is { label: string; value: string } =>
                              option.value !== null,
                          )
                          .map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                )}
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
