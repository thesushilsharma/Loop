"use client";

import { useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Scale,
  Search,
  X,
} from "lucide-react";
import Link from "next/link";
import { throttle, useQueryStates } from "nuqs";
import { useRef, useState } from "react";
import SearchFormSkeleton from "@/app/(pages)/account/uni/loading";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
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
import { UniCard, type UniversityDirectoryItem } from "@/components/uni-card";
import { useUniSearchFilterQuery } from "@/hooks/useUniSearch";
import { type UniSortOption, uniSearchParams } from "@/lib/search-params";
import { cn, formatCount } from "@/lib/utils";

const PAGE_SIZE = 18;

const sortOptions = [
  { label: "Sort by…", value: null },
  { label: "Name (A–Z)", value: "name" },
  { label: "Highest Rating", value: "rating" },
];

export function SearchForm() {
  const queryClient = useQueryClient();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [compareIds, setCompareIds] = useState<number[]>([]);

  const [{ query, sortBy, saved, page }, setSearchState] =
    useQueryStates(uniSearchParams);

  const {
    data: universities,
    isLoading,
    isError,
    isFetching,
    refetch,
  } = useUniSearchFilterQuery();

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    try {
      await refetch();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
    const nextValue = event.target.value;
    void setSearchState(
      {
        query: nextValue || null,
        page: null,
      },
      { limitUrlUpdates: throttle(150) },
    );
  };

  const handleClearSearch = () => {
    void setSearchState({ query: null, page: null });
    inputRef.current?.focus();
  };

  const handleSort = (value: string | null) => {
    void setSearchState({
      sortBy: (value as UniSortOption | null) ?? null,
      page: null,
    });
  };

  const handleClearAll = () => {
    void setSearchState({
      query: null,
      sortBy: null,
      saved: null,
      page: null,
    });
    inputRef.current?.focus();
  };

  const handleBookmarkedChange = (
    universityId: number,
    bookmarked: boolean,
  ) => {
    queryClient.setQueryData<UniversityDirectoryItem[]>(
      ["search", query, sortBy],
      (current) =>
        current?.map((item) =>
          item.universityId === universityId
            ? { ...item, isBookmarked: bookmarked }
            : item,
        ),
    );
  };

  const handleToggleCompare = (universityId: number) => {
    setCompareIds((prev) => {
      if (prev.includes(universityId)) {
        return prev.filter((id) => id !== universityId);
      }
      if (prev.length >= 3) {
        return prev;
      }
      return [...prev, universityId];
    });
  };

  const savedCount =
    universities?.filter((uni) => uni.isBookmarked).length ?? 0;
  const filteredBySaved = saved
    ? (universities?.filter((uni) => uni.isBookmarked) ?? [])
    : (universities ?? []);

  const hasActiveFilters = Boolean(query.trim() || sortBy || saved);
  const totalResults = filteredBySaved.length;
  const totalPages = Math.max(1, Math.ceil(totalResults / PAGE_SIZE));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;
  const visibleUniversities = filteredBySaved.slice(
    startIdx,
    startIdx + PAGE_SIZE,
  );

  return (
    <div className="flex w-full flex-col gap-8">
      {/* Search Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border bg-card p-5 shadow-xs"
      >
        <FieldGroup className="flex flex-col gap-4 sm:flex-row sm:items-end">
          {/* Search Input */}
          <Field className="flex-1">
            <FieldLabel htmlFor="query">Search by Name or Address</FieldLabel>
            <InputGroup className="transition-[border-color,box-shadow] duration-150 ease-out">
              <InputGroupAddon>
                <Search
                  aria-hidden="true"
                  className="transition-colors duration-150 ease-out group-focus-within/input-group:text-primary"
                />
              </InputGroupAddon>
              <InputGroupInput
                ref={inputRef}
                id="query"
                name="query"
                type="search"
                autoComplete="off"
                enterKeyHint="search"
                placeholder="Search universities, cities, or countries…"
                value={query}
                onChange={handleSearch}
                className="[&::-webkit-search-cancel-button]:hidden"
              />
              <InputGroupAddon align="inline-end">
                <InputGroupButton
                  type="button"
                  size="icon-xs"
                  aria-label="Clear search"
                  aria-hidden={!query}
                  tabIndex={query ? 0 : -1}
                  onClick={handleClearSearch}
                  className={cn(
                    "transition-[opacity,transform,background-color] duration-150 ease-out",
                    query
                      ? "scale-100 opacity-100"
                      : "pointer-events-none scale-95 opacity-0",
                  )}
                >
                  <X aria-hidden="true" />
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
          </Field>

          {/* Sorting */}
          <Field className="w-full sm:w-52">
            <FieldLabel htmlFor="sortBy">Sort by</FieldLabel>
            <Select
              name="sortBy"
              items={sortOptions}
              value={sortBy ?? null}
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
            disabled={isSubmitting || isFetching}
            className="w-full sm:w-auto"
          >
            <span className="grid items-center">
              <span
                className={cn(
                  "col-start-1 row-start-1 inline-flex items-center justify-center gap-2 transition-opacity duration-150 ease-out",
                  isSubmitting || isFetching
                    ? "invisible opacity-0"
                    : "visible opacity-100",
                )}
              >
                Search
              </span>
              <span
                aria-hidden={!(isSubmitting || isFetching)}
                className={cn(
                  "col-start-1 row-start-1 inline-flex items-center justify-center gap-2 transition-opacity duration-150 ease-out",
                  isSubmitting || isFetching
                    ? "visible opacity-100"
                    : "invisible opacity-0",
                )}
              >
                <Spinner aria-hidden="true" />
                Searching…
              </span>
            </span>
          </Button>
        </FieldGroup>
      </form>

      {/* Loading State (only when no cached data yet) */}
      {isLoading && <SearchFormSkeleton />}

      {/* Error State */}
      {isError && (
        <Alert variant="destructive" aria-live="polite">
          <AlertCircle aria-hidden="true" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>
            An error occurred while fetching results. Please try again.
          </AlertDescription>
        </Alert>
      )}

      {/* Directory Filter Summary Bar */}
      {!isLoading && !isError && universities && universities.length > 0 && (
        <div className="flex min-h-9 flex-wrap items-center justify-between gap-3">
          <span className="text-sm font-medium text-foreground tabular-nums">
            {totalResults} {totalResults === 1 ? "campus" : "campuses"}
          </span>

          <fieldset
            aria-label="Directory scope"
            className="m-0 inline-flex items-center gap-1 rounded-full border border-border/80 bg-muted/40 p-1"
          >
            <button
              type="button"
              aria-pressed={!saved}
              onClick={() => void setSearchState({ saved: null, page: null })}
              className={cn(
                "cursor-pointer rounded-full px-3 py-1 text-xs font-medium whitespace-nowrap transition-[color,background-color,box-shadow,transform] duration-150 ease-out outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97]",
                !saved
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              All ({universities.length})
            </button>
            <button
              type="button"
              aria-pressed={saved}
              onClick={() => void setSearchState({ saved: true, page: null })}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium whitespace-nowrap tabular-nums transition-[color,background-color,box-shadow,transform] duration-150 ease-out outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97]",
                saved
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Bookmark className="size-3" aria-hidden="true" />
              Saved ({savedCount})
            </button>
          </fieldset>
        </div>
      )}

      {/* No Results Found */}
      {universities !== undefined && totalResults === 0 && !isLoading && (
        <Empty className="bg-card/50">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              {saved ? (
                <Bookmark aria-hidden="true" />
              ) : (
                <Search aria-hidden="true" />
              )}
            </EmptyMedia>
            <EmptyTitle>
              {saved ? "No saved universities yet" : "No universities found"}
            </EmptyTitle>
            <EmptyDescription>
              {saved
                ? "Bookmark any campus card to keep your shortlist in one place."
                : "No universities match your current search criteria. Try clearing your search or adjusting your filters."}
            </EmptyDescription>
          </EmptyHeader>
          {hasActiveFilters && (
            <EmptyContent>
              <Button type="button" variant="outline" onClick={handleClearAll}>
                {saved ? "Show all campuses" : "Clear filters"}
              </Button>
            </EmptyContent>
          )}
        </Empty>
      )}

      {/* Uni Cards */}
      {totalResults > 0 && (
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {visibleUniversities.map((uni) => (
              <UniCard
                key={uni.universityId}
                uni={uni}
                isCompared={compareIds.includes(uni.universityId)}
                compareDisabled={compareIds.length >= 3}
                onToggleCompare={handleToggleCompare}
                onBookmarkedChange={handleBookmarkedChange}
              />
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
                  onClick={() =>
                    void setSearchState({
                      page: safePage <= 2 ? null : safePage - 1,
                    })
                  }
                  disabled={safePage <= 1}
                >
                  <ChevronLeft data-icon="inline-start" aria-hidden="true" />
                  Previous
                </Button>
                <span className="text-sm text-muted-foreground tabular-nums">
                  {safePage} / {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    void setSearchState({
                      page: Math.min(totalPages, safePage + 1),
                    })
                  }
                  disabled={safePage >= totalPages}
                >
                  Next
                  <ChevronRight data-icon="inline-end" aria-hidden="true" />
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {compareIds.length > 0 && (
        <aside
          aria-label="Campus comparison selection"
          className="fixed inset-x-4 bottom-4 z-30 mx-auto flex max-w-md items-center justify-between gap-3 rounded-full border bg-card/95 px-4 py-2.5 shadow-lg backdrop-blur-md"
        >
          <span className="text-xs font-medium text-foreground tabular-nums sm:text-sm">
            {compareIds.length}/3 campuses selected
          </span>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setCompareIds([])}
              className="h-8 rounded-full px-3 text-xs"
            >
              Clear
            </Button>
            <Button
              size="sm"
              render={
                <Link href={`/account/compare?ids=${compareIds.join(",")}`} />
              }
              nativeButton={false}
              className="h-8 rounded-full px-4 text-xs"
            >
              <Scale data-icon="inline-start" aria-hidden="true" />
              Compare Now
            </Button>
          </div>
        </aside>
      )}
    </div>
  );
}
