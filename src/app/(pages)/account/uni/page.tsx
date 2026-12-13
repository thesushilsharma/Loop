import { Suspense } from "react";
import { SearchForm } from "@/components/search-form";
import { verifySession } from "@/lib/auth/session";
import SearchFormSkeleton from "./loading";

async function UniversitiesContent() {
  await verifySession();

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Universities
        </h1>
        <p className="text-muted-foreground">
          Explore institutions, compare ratings, and read student discussions.
        </p>
      </div>

      <SearchForm />
    </div>
  );
}

export default function Universities() {
  return (
    <Suspense fallback={<SearchFormSkeleton />}>
      <UniversitiesContent />
    </Suspense>
  );
}
