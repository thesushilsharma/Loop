"use client";

import { ArrowUpRight, Users } from "lucide-react";
import Link from "next/link";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getCampusTierId, SENTIMENT_TIER_MAP } from "@/lib/sentiment-tiers";
import { formatCountLabel, formatRating } from "@/lib/utils";

export interface HeroCampusSample {
  id: string;
  shortName: string;
  name: string;
  location: string;
  rating: number;
  reviewCount: number;
  studentCount: string | null;
  highlight: string;
  href?: string;
}

const FALLBACK_CAMPUS_SAMPLES: HeroCampusSample[] = [
  {
    id: "khalifa",
    shortName: "Khalifa",
    name: "Khalifa University",
    location: "Abu Dhabi, UAE",
    rating: 4.9,
    reviewCount: 642,
    studentCount: "4,000+ students",
    highlight:
      "Recognized for engineering research labs, faculty mentorship, and strong technical cohorts.",
    href: "/account/uni",
  },
  {
    id: "aus",
    shortName: "AUS",
    name: "American University of Sharjah",
    location: "Sharjah, UAE",
    rating: 4.8,
    reviewCount: 754,
    studentCount: "6,000+ students",
    highlight:
      "Active residential campus with vibrant architecture studios, engineering clubs, and peer advising.",
    href: "/account/uni",
  },
  {
    id: "heriot-watt",
    shortName: "Heriot-Watt",
    name: "Heriot-Watt University Dubai",
    location: "Dubai Knowledge Park, UAE",
    rating: 4.8,
    reviewCount: 628,
    studentCount: "5,000+ students",
    highlight:
      "Industry-linked computing and business degrees inside Dubai Knowledge Park.",
    href: "/account/uni",
  },
];

export function HeroCampusPreview({
  samples,
}: {
  samples?: HeroCampusSample[];
}) {
  const items =
    samples && samples.length > 0 ? samples : FALLBACK_CAMPUS_SAMPLES;
  const [selectedId, setSelectedId] = useState<string>(items[0].id);

  const activeValue = items.some((item) => item.id === selectedId)
    ? selectedId
    : items[0].id;

  return (
    <Tabs
      value={activeValue}
      onValueChange={(value) => {
        if (typeof value === "string") {
          setSelectedId(value);
        }
      }}
      className="gap-0"
    >
      <Card className="border-border/80 shadow-sm">
        <CardHeader className="gap-3">
          <TabsList className="h-auto w-fit max-w-full flex-wrap p-1">
            {items.map((campus) => (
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
          {items.map((campus) => {
            const tier = SENTIMENT_TIER_MAP[getCampusTierId(campus.rating)];

            return (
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
                      <CardDescription className="truncate">
                        {campus.location}
                      </CardDescription>
                    </div>
                    <Badge
                      variant="outline"
                      className="shrink-0 gap-1.5 tabular-nums"
                    >
                      <span
                        aria-hidden="true"
                        className="size-2 rounded-full"
                        style={{ backgroundColor: tier.color }}
                      />
                      <span>{tier.label}</span>
                      <span className="text-muted-foreground">
                        · {formatRating(campus.rating)}
                      </span>
                    </Badge>
                  </div>

                  <div className="flex min-h-7 flex-wrap items-center justify-between gap-x-4 gap-y-2">
                    <span className="text-xs font-medium text-muted-foreground tabular-nums">
                      {formatCountLabel(
                        campus.reviewCount,
                        "verified rating",
                        "verified ratings",
                        true,
                      )}
                    </span>
                    <Badge variant="secondary" className="shrink-0 text-xs">
                      Live directory
                    </Badge>
                  </div>

                  <div className="min-h-[7.5rem] rounded-lg border bg-muted/40 p-4 text-sm leading-relaxed text-foreground sm:min-h-[5.5rem]">
                    <p>{campus.highlight}</p>
                  </div>
                </CardContent>

                <CardFooter className="mt-6 justify-between gap-3 border-t pt-4 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5 tabular-nums">
                    <Users className="size-3.5" aria-hidden="true" />
                    {campus.studentCount || "Verified campus"}
                  </span>
                  <Link
                    href={campus.href ?? "/account/uni"}
                    className="inline-flex items-center gap-1 font-medium text-primary transition-colors hover:underline"
                  >
                    <span>Explore campus</span>
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </CardFooter>
              </TabsContent>
            );
          })}
        </div>
      </Card>
    </Tabs>
  );
}
