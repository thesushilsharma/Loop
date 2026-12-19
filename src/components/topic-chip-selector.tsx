"use client";

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { CAMPUS_TOPICS, type CampusTopicId } from "@/lib/campus-topics";
import { cn } from "@/lib/utils";

/**
 * Shared accessible topic pill selector built on Base UI ToggleGroup, used in
 * review/discussion composers (optional toggleable tag) and feed filter bars.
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
  const groupValue = selectedTopic
    ? [selectedTopic]
    : showAllOption
      ? ["all"]
      : [];

  return (
    <ToggleGroup
      aria-label={label}
      variant="outline"
      size="xs"
      disabled={disabled}
      multiple={false}
      value={groupValue}
      onValueChange={(nextValues) => {
        const picked = nextValues[0];
        if (!picked || picked === "all") {
          onSelectTopic(null);
          return;
        }
        onSelectTopic(picked as CampusTopicId);
      }}
      className={cn("flex-wrap", className)}
    >
      {showAllOption && (
        <ToggleGroupItem value="all">All topics</ToggleGroupItem>
      )}

      {CAMPUS_TOPICS.map((topic) => (
        <ToggleGroupItem key={topic.id} value={topic.id}>
          {topic.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
