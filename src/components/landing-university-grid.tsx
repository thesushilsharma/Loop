"use client";

import { GraduationCap, MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { CampusVerdictBadge } from "@/components/campus-verdict-badge";
import { TuitionBadge } from "@/components/tuition-badge";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { PublicLandingUniversity } from "@/drizzle/queries/uni";
import { formatCountLabel } from "@/lib/utils";

export function LandingUniversityGrid({
  universities,
}: {
  universities: PublicLandingUniversity[];
}) {
  const [selectedCountry, setSelectedCountry] = useState<string>("all");

  const countryOptions = useMemo(() => {
    const counts = new Map<string, number>();
    for (const uni of universities) {
      counts.set(uni.country, (counts.get(uni.country) ?? 0) + 1);
    }
    return [
      { id: "all", label: "All", count: universities.length },
      ...Array.from(counts.entries()).map(([country, count]) => ({
        id: country,
        label: country,
        count,
      })),
    ];
  }, [universities]);

  const filteredUniversities = useMemo(() => {
    if (selectedCountry === "all") return universities;
    return universities.filter((uni) => uni.country === selectedCountry);
  }, [selectedCountry, universities]);

  return (
    <div className="flex flex-col gap-6">
      {countryOptions.length > 2 && (
        <ToggleGroup
          aria-label="Filter universities by country"
          variant="outline"
          size="sm"
          multiple={false}
          value={[selectedCountry]}
          onValueChange={(nextValues) => {
            setSelectedCountry(nextValues[0] || "all");
          }}
          className="flex-wrap"
        >
          {countryOptions.map((option) => (
            <ToggleGroupItem key={option.id} value={option.id}>
              <span>{option.label}</span>
              <span className="text-[11px] opacity-75 tabular-nums">
                {option.count}
              </span>
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      )}

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filteredUniversities.map((uni) => (
          <Link
            key={uni.universityId}
            href={`/account/uni/${uni.universityId}`}
            className="group block rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <Card className="h-full overflow-hidden transition-[border-color,box-shadow] duration-150 ease-out hover:border-primary/40 hover:shadow-md">
              <div className="relative h-48 w-full overflow-hidden bg-muted">
                {uni.imageUrl ? (
                  <Image
                    src={uni.imageUrl}
                    alt={`${uni.title} campus`}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-300 ease-out group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                    <GraduationCap className="size-10" aria-hidden="true" />
                  </div>
                )}
                {uni.featured && (
                  <Badge className="absolute top-3 left-3">Featured</Badge>
                )}
              </div>

              <CardHeader className="gap-1.5">
                <CardTitle
                  dir="auto"
                  className="text-balance text-lg leading-snug transition-colors group-hover:text-primary"
                >
                  {uni.title}
                </CardTitle>
                <CardDescription className="flex items-center gap-1.5">
                  <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                  <span dir="auto">
                    {uni.region}, {uni.country}
                  </span>
                </CardDescription>
              </CardHeader>

              <CardContent className="flex items-center justify-between gap-4 border-t pt-4">
                <div className="flex flex-wrap items-center gap-2">
                  <CampusVerdictBadge verdict={uni.verdict} />
                  {uni.reviewCount > 0 && (
                    <span className="text-xs text-muted-foreground tabular-nums">
                      {formatCountLabel(
                        uni.reviewCount,
                        "review",
                        "reviews",
                        true,
                      )}
                    </span>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <TuitionBadge
                    tier={uni.tuitionTier}
                    range={uni.tuitionRange}
                  />
                  {uni.studentCount && (
                    <span className="text-xs font-medium text-muted-foreground tabular-nums">
                      {uni.studentCount}
                    </span>
                  )}
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
