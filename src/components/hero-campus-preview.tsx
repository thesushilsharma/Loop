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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatCountLabel, formatRating } from "@/lib/utils";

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

  return (
    <Tabs
      value={selectedId}
      onValueChange={(value) => {
        if (typeof value === "string") {
          setSelectedId(value as (typeof CAMPUS_SAMPLES)[number]["id"]);
        }
      }}
      className="gap-0"
    >
      <Card className="border-border/80 shadow-sm">
        <CardHeader className="gap-3">
          <TabsList className="h-auto w-fit p-1">
            {CAMPUS_SAMPLES.map((campus) => (
              <TabsTrigger
                key={campus.id}
                value={campus.id}
                className="flex-none px-3 py-1 text-xs"
              >
                {campus.shortName}
              </TabsTrigger>
            ))}
          </TabsList>
        </CardHeader>

        <div className="grid">
          {CAMPUS_SAMPLES.map((campus) => (
            <TabsContent
              key={campus.id}
              value={campus.id}
              className="col-start-1 row-start-1"
            >
              <CardContent className="flex flex-col gap-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <CardTitle className="min-h-[4.25rem] text-balance text-lg leading-snug sm:min-h-[3.25rem]">
                      {campus.name}
                    </CardTitle>
                    <CardDescription>{campus.location}</CardDescription>
                  </div>
                  <Badge variant="secondary" className="shrink-0 tabular-nums">
                    {formatRating(campus.rating)} / 5
                  </Badge>
                </div>

                <div className="flex min-h-7 flex-wrap items-center justify-between gap-x-4 gap-y-2">
                  <div className="flex items-center gap-2">
                    <StarRating rating={campus.rating} />
                    <span className="text-xs text-muted-foreground tabular-nums">
                      {formatCountLabel(campus.reviewCount, "review")}
                    </span>
                  </div>
                  <Badge variant="outline" className="shrink-0 text-xs">
                    Verified campus
                  </Badge>
                </div>

                <blockquote className="min-h-[9.5rem] rounded-lg border bg-muted/40 p-4 text-sm leading-relaxed text-foreground sm:min-h-[5.75rem]">
                  “{campus.quote}”
                  <footer className="mt-2 text-xs text-muted-foreground">
                    — {campus.author}
                  </footer>
                </blockquote>
              </CardContent>

              <CardFooter className="mt-6 justify-between border-t pt-4 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <MessageSquare className="size-3.5" aria-hidden="true" />
                  {formatCountLabel(campus.threadCount, "active thread")}
                </span>
                <span>Updated by verified students</span>
              </CardFooter>
            </TabsContent>
          ))}
        </div>
      </Card>
    </Tabs>
  );
}
