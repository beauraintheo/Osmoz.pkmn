import { fetchExpansion, fetchExpansionList } from "@osmoztcg/catalog";
import type { CatalogExpansion } from "@osmoztcg/catalog/schemas";
import {
  type QueryKeyWithDataTag,
  queryOptions,
  type UnusedSkipTokenOptions,
} from "@tanstack/react-query";

type Key = readonly ["catalog", "expansions", string];
type Options = UnusedSkipTokenOptions<CatalogExpansion, Error, CatalogExpansion, Key> &
  QueryKeyWithDataTag<Key, CatalogExpansion, Error>;

export const expansionListQueryOptions = queryOptions({
  queryFn: ({ signal }) => fetchExpansionList(signal),
  queryKey: ["catalog", "expansions"] as const,
  retry: false,
  staleTime: "static",
});

export const expansionQueryOptions = (expansionId: string): Options =>
  queryOptions({
    queryFn: ({ signal }) => fetchExpansion(expansionId, signal),
    queryKey: ["catalog", "expansions", expansionId] as const,
    retry: false,
    staleTime: "static",
  });
