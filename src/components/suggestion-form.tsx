"use client";

import { AlertCircle, CheckCircle2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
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
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";

interface SuggestionFormProps {
  universityId: number;
}

export function SuggestionForm({ universityId }: SuggestionFormProps) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    const formData = new FormData();
    formData.append("title", title);
    formData.append("content", content);
    formData.append("universityId", universityId.toString());

    startTransition(async () => {
      try {
        const result = await createSuggestion(formData);
        if (result.error) {
          setError(result.error);
          return;
        }

        setTitle("");
        setContent("");
        setSuccess(true);

        router.refresh();
      } catch (err) {
        console.error("Error creating suggestion:", err);
        setError("Failed to create suggestion");
      }
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Submit a Suggestion</CardTitle>
        <CardDescription>
          Propose a feature or improvement for the community.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit}>
          <FieldGroup>
            {error && (
              <Alert variant="destructive" aria-live="polite">
                <AlertCircle aria-hidden="true" />
                <AlertDescription>{error}</AlertDescription>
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

            <Field>
              <FieldLabel htmlFor="suggestion-title">Title</FieldLabel>
              <Input
                id="suggestion-title"
                autoComplete="off"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter a title for your suggestion…"
                required
                minLength={3}
                maxLength={200}
                disabled={isPending}
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="suggestion-content">Details</FieldLabel>
              <Textarea
                id="suggestion-content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Describe your suggestion in detail…"
                required
                minLength={10}
                maxLength={2000}
                rows={5}
                disabled={isPending}
              />
              <span className="text-right text-xs text-muted-foreground tabular-nums">
                {content.length}/2000
              </span>
            </Field>

            <Button type="submit" disabled={isPending} className="w-full">
              {isPending ? (
                <>
                  <Spinner data-icon="inline-start" />
                  Submitting…
                </>
              ) : (
                "Submit Suggestion"
              )}
            </Button>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}
