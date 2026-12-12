"use client";

import { Check, Trash, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

interface ConfirmDeleteButtonProps {
  label: string;
  onConfirm: () => Promise<void> | void;
  disabled?: boolean;
}

export function ConfirmDeleteButton({
  label,
  onConfirm,
  disabled = false,
}: ConfirmDeleteButtonProps) {
  const [confirming, setConfirming] = useState(false);

  if (confirming) {
    return (
      <fieldset
        className="m-0 inline-flex min-w-0 items-center gap-1 rounded-lg border border-destructive/30 bg-destructive/5 p-0.5"
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            setConfirming(false);
          }
        }}
      >
        <legend className="sr-only">Confirm {label}</legend>
        <Button
          type="button"
          variant="destructive"
          size="sm"
          disabled={disabled}
          onClick={async () => {
            await onConfirm();
            setConfirming(false);
          }}
          className="h-7 px-2 text-xs"
        >
          {disabled ? (
            <Spinner data-icon="inline-start" />
          ) : (
            <Check data-icon="inline-start" aria-hidden="true" />
          )}
          Delete
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          disabled={disabled}
          aria-label="Cancel deletion"
          onClick={() => setConfirming(false)}
          className="size-7"
        >
          <X aria-hidden="true" />
        </Button>
      </fieldset>
    );
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label={label}
      disabled={disabled}
      onClick={() => setConfirming(true)}
      className="text-muted-foreground hover:text-destructive"
    >
      <Trash aria-hidden="true" />
    </Button>
  );
}
