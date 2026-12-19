"use client";

import { Bookmark } from "lucide-react";
import { useEffect, useState } from "react";
import { toggleUniversityBookmark } from "@/app/actions/bookmarks";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function BookmarkButton({
  universityId,
  initialBookmarked = false,
  variant = "pill",
  onBookmarkedChange,
  className,
}: {
  universityId: number;
  initialBookmarked?: boolean;
  variant?: "pill" | "icon";
  onBookmarkedChange?: (universityId: number, bookmarked: boolean) => void;
  className?: string;
}) {
  const [bookmarked, setBookmarked] = useState(initialBookmarked);
  const [isPending, setIsPending] = useState(false);

  useEffect(() => {
    setBookmarked(initialBookmarked);
  }, [initialBookmarked]);

  const handleToggle = async (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (isPending) return;

    const previous = bookmarked;
    const next = !previous;
    setBookmarked(next);
    onBookmarkedChange?.(universityId, next);
    setIsPending(true);

    try {
      const result = await toggleUniversityBookmark(universityId);
      if (!result.success || result.bookmarked === undefined) {
        setBookmarked(previous);
        onBookmarkedChange?.(universityId, previous);
        return;
      }

      setBookmarked(result.bookmarked);
      onBookmarkedChange?.(universityId, result.bookmarked);
    } catch {
      setBookmarked(previous);
      onBookmarkedChange?.(universityId, previous);
    } finally {
      setIsPending(false);
    }
  };

  if (variant === "icon") {
    return (
      <Button
        type="button"
        variant="secondary"
        size="icon-sm"
        aria-pressed={bookmarked}
        aria-label={bookmarked ? "Remove saved university" : "Save university"}
        disabled={isPending}
        onClick={handleToggle}
        className={cn(
          "rounded-full bg-background/90 shadow-xs backdrop-blur-xs hover:bg-background",
          bookmarked
            ? "text-primary"
            : "text-muted-foreground hover:text-foreground",
          className,
        )}
      >
        <Bookmark
          className={cn("size-3.5", bookmarked && "fill-current")}
          aria-hidden="true"
        />
      </Button>
    );
  }

  return (
    <Button
      type="button"
      variant={bookmarked ? "secondary" : "outline"}
      size="sm"
      aria-pressed={bookmarked}
      disabled={isPending}
      onClick={handleToggle}
      className={cn(
        "gap-1.5 rounded-full px-3.5",
        bookmarked && "text-primary",
        className,
      )}
    >
      <Bookmark
        className={cn("size-3.5", bookmarked && "fill-current")}
        aria-hidden="true"
      />
      <span>{bookmarked ? "Saved" : "Save"}</span>
    </Button>
  );
}
