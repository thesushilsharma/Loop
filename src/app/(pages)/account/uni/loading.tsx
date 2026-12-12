import { Skeleton } from "@/components/ui/skeleton";

export default function SearchFormSkeleton() {
  return (
    <div className="flex w-full flex-col gap-8">
      {/* Search Form Skeleton */}
      <div className="rounded-xl border bg-card p-5 shadow-xs">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-9 w-full" />
          </div>
          <div className="flex w-full flex-col gap-2 sm:w-52">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-9 w-full" />
          </div>
          <Skeleton className="h-9 w-full sm:w-24" />
        </div>
      </div>

      {/* Uni Cards Skeleton */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {["a", "b", "c", "d", "e", "f"].map((key) => (
          <div
            key={`skeleton-${key}`}
            className="flex flex-col gap-4 rounded-xl border bg-card p-6"
          >
            <Skeleton className="h-44 w-full rounded-lg" />
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-9 w-full" />
          </div>
        ))}
      </div>
    </div>
  );
}
