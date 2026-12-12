"use client";

import { AlertCircle, ChevronLeft, ChevronRight, Search } from "lucide-react";
import { useQueryState } from "nuqs";
import { useState } from "react";
import SearchFormSkeleton from "@/app/(pages)/account/uni/loading";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { UniCard } from "@/components/uni-card";
import { useUniSearchFilterQuery } from "@/hooks/useUniSearch";
import { formatCount } from "@/lib/utils";

const PAGE_SIZE = 18;

const sortOptions = [
  { label: "Sort by…", value: null },
  { label: "Name (A–Z)", value: "name" },
  { label: "Highest Rating", value: "rating" },
];

export function SearchForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [page, setPage] = useState(1);

  const [query, setQuery] = useQueryState("query");
  const [sortBy, setSortBy] = useQueryState("sortBy");
  const {
    data: universities,
    isLoading,
    isError,
    refetch,
  } = useUniSearchFilterQuery();

  const handleSubmit = async (formData: FormData) => {
    const queryValue = (formData.get("query") as string) || "";
    const sortByValue = (formData.get("sortBy") as string) || "";

    setQuery(queryValue || null);
    setSortBy(sortByValue || null);
    setPage(1);

    setIsSubmitting(true);
    try {
      await refetch();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(event.target.value || null);
    setPage(1);
  };

  const handleSort = (value: string | null) => {
    setSortBy(value || null);
    setPage(1);
  };

  const totalResults = universities?.length ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalResults / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;
  const visibleUniversities =
    universities?.slice(startIdx, startIdx + PAGE_SIZE) ?? [];

  return (
    <div className="flex w-full flex-col gap-8">
      {/* Search Form */}
      <form
        action={handleSubmit}
        className="rounded-xl border bg-card p-5 shadow-xs"
      >
        <FieldGroup className="flex flex-col gap-4 sm:flex-row sm:items-end">
          {/* Search Input */}
          <Field className="flex-1">
            <FieldLabel htmlFor="query">Search by Name or Address</FieldLabel>
            <InputGroup>
              <InputGroupAddon>
                <Search aria-hidden="true" />
              </InputGroupAddon>
              <InputGroupInput
                id="query"
                name="query"
                type="search"
                autoComplete="off"
                enterKeyHint="search"
                placeholder="Search universities, cities, or countries…"
                value={query || ""}
                onChange={handleSearch}
              />
            </InputGroup>
          </Field>

          {/* Sorting */}
          <Field className="w-full sm:w-52">
            <FieldLabel htmlFor="sortBy">Sort by</FieldLabel>
            <Select
              name="sortBy"
              items={sortOptions}
              value={sortBy || null}
              onValueChange={handleSort}
            >
              <SelectTrigger id="sortBy" className="w-full">
                <SelectValue placeholder="Sort by…" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {sortOptions
                    .filter(
                      (option): option is { label: string; value: string } =>
                        option.value !== null,
                    )
                    .map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>

          {/* Search Button */}
          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full sm:w-auto"
          >
            {isSubmitting ? (
              <>
                <Spinner data-icon="inline-start" />
                Searching…
              </>
            ) : (
              "Search"
            )}
          </Button>
        </FieldGroup>
      </form>

      {/* Loading State */}
      {isLoading && <SearchFormSkeleton />}

      {/* Error State */}
      {isError && (
        <Alert variant="destructive">
          <AlertCircle />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>
            An error occurred while fetching results. Please try again.
          </AlertDescription>
        </Alert>
      )}

      {/* No Results Found */}
      {universities !== undefined &&
        universities.length === 0 &&
        !isLoading && (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Search />
              </EmptyMedia>
              <EmptyTitle>No universities found</EmptyTitle>
              <EmptyDescription>
                No universities match your current search criteria. Try clearing
                your search or adjusting your filters.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}

      {/* Uni Cards */}
      {universities && universities.length > 0 && (
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {visibleUniversities.map((uni) => (
              <UniCard key={uni.universityId} uni={uni} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-4 border-t pt-4">
              <p className="text-sm text-muted-foreground tabular-nums">
                Showing {formatCount(startIdx + 1)}–
                {formatCount(Math.min(startIdx + PAGE_SIZE, totalResults))} of{" "}
                {formatCount(totalResults)}
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={safePage <= 1}
                >
                  <ChevronLeft data-icon="inline-start" />
                  Previous
                </Button>
                <span className="text-sm text-muted-foreground tabular-nums">
                  {safePage} / {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={safePage >= totalPages}
                >
                  Next
                  <ChevronRight data-icon="inline-end" />
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
