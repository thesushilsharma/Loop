"use client";

import { useQuery } from "@tanstack/react-query";
import { useQueryStates } from "nuqs";
import { fetchUniversities } from "@/app/actions/search";
import { uniSearchParams } from "@/lib/search-params";

export function useUniSearchFilterQuery() {
  const [{ query, sortBy }] = useQueryStates(uniSearchParams);

  return useQuery({
    queryKey: ["search", query, sortBy],
    queryFn: () => {
      const formData = new FormData();
      if (query.trim()) formData.append("query", query.trim());
      if (sortBy) formData.append("sortBy", sortBy);
      return fetchUniversities(formData);
    },
    placeholderData: (previousData) => previousData,
    staleTime: 120000,
    refetchInterval: 45000,
    refetchOnWindowFocus: true,
    retry: 1,
  });
}
