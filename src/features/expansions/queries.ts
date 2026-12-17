import {
  type QueryKeyWithDataTag,
  queryOptions,
  type UnusedSkipTokenOptions,
} from "@tanstack/react-query";

import {
  type Expansion,
  type ExpansionListItem,
  expansionListSchema,
  parseExpansion,
} from "./schemas";

export const expansionListQueryOptions = queryOptions({
  queryFn: async ({ signal }): Promise<ExpansionListItem[]> => {
    const response = await fetch("/catalog/fr/expansions.json", { signal });

    if (!response.ok) {
      throw new Error("Liste des extensions indisponible.");
    }

    return expansionListSchema.parse(await response.json());
  },
  queryKey: ["catalog", "fr", "expansions"] as const,
  retry: false,
  staleTime: "static",
});

type Key = readonly ["catalog", "fr", "expansions", string];
type Options = UnusedSkipTokenOptions<Expansion, Error, Expansion, Key> &
  QueryKeyWithDataTag<Key, Expansion, Error>;

export const expansionQueryOptions = (expansionId: string): Options =>
  queryOptions({
    queryFn: async ({ signal }): Promise<Expansion> => {
      const response = await fetch(`/catalog/fr/${encodeURIComponent(expansionId)}.json`, {
        signal,
      });

      if (!response.ok || response.headers.get("content-type")?.includes("text/html")) {
        throw new Error("Catalogue local indisponible. Lancez pnpm catalog:sync puis réessayez.");
      }

      return parseExpansion(await response.json(), expansionId);
    },
    queryKey: ["catalog", "fr", "expansions", expansionId] as const,
    retry: false,
    staleTime: "static",
  });
