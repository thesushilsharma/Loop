"use client";

import { CAMPUS_TOPICS, type CampusTopicId } from "@/lib/campus-topics";
import { cn } from "@/lib/utils";

/**
 * Shared accessible topic pill selector used both inside review/discussion
 * composers (optional toggleable tag) and feed filter bars.
 */
export function TopicChipSelector({
  selectedTopic,
  onSelectTopic,
  label = "Topic",
  showAllOption = false,
  disabled = false,
  className,
}: {
  selectedTopic: CampusTopicId | null;
  onSelectTopic: (topic: CampusTopicId | null) => void;
  label?: string;
  showAllOption?: boolean;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <fieldset
      aria-label={label}
      className={cn(
        "m-0 flex flex-wrap items-center gap-1.5 border-0 p-0",
        className,
      )}
    >
      {showAllOption && (
        <button
          type="button"
          disabled={disabled}
          aria-pressed={selectedTopic === null}
          onClick={() => onSelectTopic(null)}
          className={cn(
            "cursor-pointer rounded-full border px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-[color,background-color,border-color,transform] duration-150 ease-out outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50",
            selectedTopic === null
              ? "border-primary/40 bg-accent text-accent-foreground"
              : "border-border/70 bg-background text-muted-foreground hover:border-border hover:text-foreground",
          )}
        >
          All topics
        </button>
      )}

      {CAMPUS_TOPICS.map((topic) => {
        const isSelected = selectedTopic === topic.id;
        return (
          <button
            key={topic.id}
            type="button"
            disabled={disabled}
            aria-pressed={isSelected}
            onClick={() => onSelectTopic(isSelected ? null : topic.id)}
            className={cn(
              "cursor-pointer rounded-full border px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-[color,background-color,border-color,transform] duration-150 ease-out outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50",
              isSelected
                ? "border-primary/40 bg-accent text-accent-foreground"
                : "border-border/70 bg-background text-muted-foreground hover:border-border hover:text-foreground",
            )}
          >
            {topic.label}
          </button>
        );
      })}
    </fieldset>
  );
}
