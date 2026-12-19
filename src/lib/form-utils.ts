import type { KeyboardEvent } from "react";
import { type AppUser, splitUserName } from "@/lib/auth/types";
import { getInitials } from "@/lib/utils";

/**
 * Normalize TanStack Form field errors into shadcn FieldError shape.
 */
export function toFieldErrors(
  errors: ReadonlyArray<unknown>,
): Array<{ message?: string } | undefined> | undefined {
  const normalized = errors
    .map((err) => {
      if (!err) return undefined;
      if (typeof err === "string") return { message: err };
      if (typeof err === "object" && "message" in err) {
        return { message: String((err as { message: unknown }).message) };
      }
      return { message: String(err) };
    })
    .filter((item): item is { message: string } => Boolean(item?.message));

  return normalized.length > 0 ? normalized : undefined;
}

/**
 * Semantic character-counter tone using OKLCH design tokens.
 */
export function getCharCountToneClass(
  length: number,
  maxLength: number,
): string {
  if (length >= maxLength) {
    return "font-medium text-destructive";
  }
  if (length >= Math.floor(maxLength * 0.9)) {
    return "font-medium text-warning-foreground dark:text-warning";
  }
  return "text-muted-foreground";
}

/**
 * Detects Cmd+Enter (macOS) or Ctrl+Enter (Windows/Linux) inside textareas.
 */
export function isSubmitShortcut(
  event: KeyboardEvent<HTMLTextAreaElement>,
): boolean {
  return (event.metaKey || event.ctrlKey) && event.key === "Enter";
}

/**
 * Resolves display handle and avatar initials consistently across composers.
 */
export function resolveComposerAuthor(user?: AppUser | null): {
  authorHandle: string;
  initials: string;
} {
  const { firstName, lastName } = splitUserName(user?.name);
  const initials = getInitials(firstName, lastName, user?.email ?? undefined);
  const authorHandle =
    user?.email?.split("@")[0]?.trim() || user?.name?.trim() || "student";

  return { authorHandle, initials };
}
