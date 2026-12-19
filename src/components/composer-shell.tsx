"use client";

import { AlertCircle, CheckCircle2 } from "lucide-react";
import type { ReactNode } from "react";
import { TopicChipSelector } from "@/components/topic-chip-selector";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardFooter } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import type { AppUser } from "@/lib/auth/types";
import type { CampusTopicId } from "@/lib/campus-topics";
import { resolveComposerAuthor } from "@/lib/form-utils";
import { cn } from "@/lib/utils";

/**
 * Shared elevated composer card frame with crisp border/shadow focus feedback.
 */
export function ComposerCard({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <Card
      className={cn(
        "gap-0 overflow-hidden border-border/80 py-0 shadow-xs transition-[border-color,box-shadow] duration-200 ease-out focus-within:border-ring/50 focus-within:shadow-sm",
        className,
      )}
    >
      {children}
    </Card>
  );
}

/**
 * Shared author avatar + handle chip rendered at the leading edge of composer headers.
 */
export function ComposerAuthor({ user }: { user?: AppUser | null }) {
  const { authorHandle, initials } = resolveComposerAuthor(user);

  return (
    <div className="flex min-w-0 flex-1 items-center gap-2.5">
      <Avatar className="size-8 shrink-0 ring-1 ring-border/60">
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
        className="min-w-0 truncate text-sm font-medium tracking-tight text-foreground"
      >
        @{authorHandle}
      </span>
    </div>
  );
}

/**
 * Shared optional topic chip picker stacked cleanly to avoid right-edge crowding.
 */
export function ComposerTopicField({
  label,
  selectedTopic,
  onSelectTopic,
  disabled,
}: {
  label: string;
  selectedTopic: CampusTopicId | null;
  onSelectTopic: (topic: CampusTopicId | null) => void;
  disabled: boolean;
}) {
  return (
    <div className="flex flex-col gap-2 border-t border-border/50 pt-3">
      <span className="text-xs font-medium text-muted-foreground">
        Topic{" "}
        <span className="font-normal text-muted-foreground/75">(optional)</span>
      </span>
      <TopicChipSelector
        label={label}
        selectedTopic={selectedTopic}
        onSelectTopic={onSelectTopic}
        disabled={disabled}
      />
    </div>
  );
}

/**
 * Shared live status alert with gentle non-keyframe entrance transition.
 */
export function ComposerStatusAlert({
  variant,
  message,
}: {
  variant: "success" | "error";
  message: string;
}) {
  return (
    <Alert
      aria-live="polite"
      variant={variant === "error" ? "destructive" : "default"}
      className="transition-[opacity,transform] duration-200 ease-out starting:translate-y-1 starting:opacity-0"
    >
      {variant === "success" ? (
        <CheckCircle2 className="text-success" aria-hidden="true" />
      ) : (
        <AlertCircle aria-hidden="true" />
      )}
      <AlertDescription>{message}</AlertDescription>
    </Alert>
  );
}

/**
 * Shared composer footer with constructive guidance, keyboard shortcut hint,
 * and width-locked async submit button.
 */
export function ComposerSubmitFooter({
  hint,
  submitLabel,
  isSubmitting,
}: {
  hint: string;
  submitLabel: string;
  isSubmitting: boolean;
}) {
  return (
    <CardFooter className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 bg-muted/20 px-5 py-3">
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <span>{hint}</span>
        <kbd
          className="hidden rounded-md border border-border/80 bg-background px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted-foreground shadow-2xs sm:inline-flex"
          title="Press Command + Enter or Control + Enter to submit"
        >
          ⌘/Ctrl ↵
        </kbd>
      </div>

      <Button
        type="submit"
        disabled={isSubmitting}
        className="rounded-full px-5"
      >
        <span className="grid items-center">
          <span
            className={cn(
              "col-start-1 row-start-1 inline-flex items-center justify-center transition-opacity duration-150 ease-out",
              isSubmitting ? "invisible opacity-0" : "visible opacity-100",
            )}
          >
            {submitLabel}
          </span>
          <span
            aria-hidden={!isSubmitting}
            className={cn(
              "col-start-1 row-start-1 inline-flex items-center justify-center gap-2 transition-opacity duration-150 ease-out",
              isSubmitting ? "visible opacity-100" : "invisible opacity-0",
            )}
          >
            <Spinner aria-hidden="true" />
            Posting…
          </span>
        </span>
      </Button>
    </CardFooter>
  );
}
