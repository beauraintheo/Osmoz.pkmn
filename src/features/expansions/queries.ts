import {
  type QueryKeyWithDataTag,
  queryOptions,
  type UnusedSkipTokenOptions,
} from "@tanstack/react-query";

import { type Expansion, parseExpansion } from "./schemas";

export const featuredExpansionId = "30th";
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
