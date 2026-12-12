"use client";

import { MessageSquare } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { StarRating } from "@/components/ui/star-rating";
import { cn, formatCountLabel, formatRating } from "@/lib/utils";

const CAMPUS_SAMPLES = [
  {
    id: "mit",
    shortName: "MIT",
    name: "Massachusetts Institute of Technology",
    location: "Cambridge, MA",
    rating: 4.9,
    reviewCount: 980,
    threadCount: 142,
    quote:
      "Makerspaces stay open late and project courses pair freshmen directly with research labs.",
    author: "Mechanical Engineering ’26",
  },
  {
    id: "oxford",
    shortName: "Oxford",
    name: "University of Oxford",
    location: "Oxford, UK",
    rating: 4.7,
    reviewCount: 760,
    threadCount: 98,
    quote:
      "Weekly tutorials mean nowhere to hide—you learn to defend your thinking fast.",
    author: "PPE Undergraduate ’25",
  },
  {
    id: "stanford",
    shortName: "Stanford",
    name: "Stanford University",
    location: "Stanford, CA",
    rating: 4.8,
    reviewCount: 890,
    threadCount: 124,
    quote:
      "Cross-department seminars make it easy to take design studio classes alongside CS.",
    author: "Computer Science ’26",
  },
] as const;

export function HeroCampusPreview() {
  const [selectedId, setSelectedId] =
    useState<(typeof CAMPUS_SAMPLES)[number]["id"]>("mit");
  const active =
    CAMPUS_SAMPLES.find((item) => item.id === selectedId) ?? CAMPUS_SAMPLES[0];

  return (
    <Card className="border-border/80 shadow-sm">
      <CardHeader className="gap-3">
        <div
          role="tablist"
          aria-label="Sample campuses"
          className="inline-flex w-fit rounded-lg bg-muted p-1"
        >
          {CAMPUS_SAMPLES.map((campus) => {
            const isSelected = campus.id === active.id;
            return (
              <button
                key={campus.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedId(campus.id)}
                className={cn(
                  "rounded-md px-3 py-1 text-xs font-medium transition-[color,background-color,box-shadow,transform] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97]",
                  isSelected
                    ? "bg-card text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {campus.shortName}
              </button>
            );
          })}
        </div>

        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-0.5">
            <CardTitle className="text-balance text-lg leading-snug">
              {active.name}
            </CardTitle>
            <CardDescription>{active.location}</CardDescription>
          </div>
          <Badge variant="secondary" className="shrink-0 tabular-nums">
            {formatRating(active.rating)} / 5
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <StarRating rating={active.rating} />
          <span className="text-xs text-muted-foreground tabular-nums">
            {formatCountLabel(active.reviewCount, "review")}
          </span>
        </div>

        <blockquote className="rounded-lg border bg-muted/40 p-4 text-sm leading-relaxed text-foreground">
          “{active.quote}”
          <footer className="mt-2 text-xs text-muted-foreground">
            — {active.author}
          </footer>
        </blockquote>
      </CardContent>

      <CardFooter className="justify-between border-t pt-4 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5 tabular-nums">
          <MessageSquare className="size-3.5" aria-hidden="true" />
          {formatCountLabel(active.threadCount, "active thread")}
        </span>
        <span>Updated by verified students</span>
      </CardFooter>
    </Card>
  );
}
