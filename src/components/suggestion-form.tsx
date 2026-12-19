"use client";

import { useForm } from "@tanstack/react-form";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createSuggestion } from "@/app/actions/suggestions";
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
import { createSuggestionSchema } from "@/lib/schemas/suggestions";

const suggestionFormSchema = createSuggestionSchema.pick({
  title: true,
  content: true,
});

interface SuggestionFormProps {
  universityId: number;
}

export function SuggestionForm({ universityId }: SuggestionFormProps) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const form = useForm({
    defaultValues: {
      title: "",
      content: "",
    },
    validators: {
      onSubmit: suggestionFormSchema,
    },
    onSubmit: async ({ value }) => {
      setServerError(null);
      setSuccess(false);

      const formData = new FormData();
      formData.append("title", value.title.trim());
      formData.append("content", value.content.trim());
      formData.append("universityId", universityId.toString());

      try {
        const result = await createSuggestion(formData);
        if (result.error) {
          setServerError(result.error);
          return;
        }

        form.reset();
        setSuccess(true);
        router.refresh();
      } catch (err) {
        console.error("Error creating suggestion:", err);
        setServerError("Failed to create suggestion");
      }
    },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Submit a Suggestion</CardTitle>
        <CardDescription>
          Propose a feature or improvement for the community.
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
            {serverError && (
              <Alert variant="destructive" aria-live="polite">
                <AlertCircle aria-hidden="true" />
                <AlertDescription>{serverError}</AlertDescription>
              </Alert>
            )}

            {success && (
              <Alert aria-live="polite">
                <CheckCircle2 className="text-success" aria-hidden="true" />
                <AlertDescription>
                  Suggestion created successfully.
                </AlertDescription>
              </Alert>
            )}

            <form.Field name="title">
              {(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid;

                return (
                  <Field data-invalid={isInvalid || undefined}>
                    <FieldLabel htmlFor="suggestion-title">Title</FieldLabel>
                    <form.Subscribe selector={(state) => state.isSubmitting}>
                      {(isSubmitting) => (
                        <Input
                          id="suggestion-title"
                          name={field.name}
                          autoComplete="off"
                          value={field.state.value}
                          onBlur={field.handleBlur}
                          onChange={(event) =>
                            field.handleChange(event.target.value)
                          }
                          placeholder="Enter a title for your suggestion…"
                          maxLength={200}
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
                    <FieldLabel htmlFor="suggestion-content">
                      Details
                    </FieldLabel>
                    <form.Subscribe selector={(state) => state.isSubmitting}>
                      {(isSubmitting) => (
                        <Textarea
                          id="suggestion-content"
                          name={field.name}
                          value={field.state.value}
                          onBlur={field.handleBlur}
                          onChange={(event) =>
                            field.handleChange(event.target.value)
                          }
                          placeholder="Describe your suggestion in detail…"
                          maxLength={2000}
                          rows={5}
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

            <form.Subscribe selector={(state) => state.isSubmitting}>
              {(isSubmitting) => (
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full"
                >
                  {isSubmitting ? (
                    <>
                      <Spinner data-icon="inline-start" />
                      Submitting…
                    </>
                  ) : (
                    "Submit Suggestion"
                  )}
                </Button>
              )}
            </form.Subscribe>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}
