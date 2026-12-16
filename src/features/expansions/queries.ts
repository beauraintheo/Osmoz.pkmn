import {
  type QueryKeyWithDataTag,
  queryOptions,
  type UnusedSkipTokenOptions,
} from "@tanstack/react-query";

import { type Expansion, toExpansion } from "./mappers";
import { parseTcgdexSet } from "./schemas";
import { fetchTcgdex, shouldRetryTcgdex, tcgdexLanguage } from "./tcgdexClient";

export const featuredExpansionId = "sv03.5";

export type ExpansionQueryKey = readonly ["tcgdex", typeof tcgdexLanguage, "expansions", string];

type ExpansionQueryOptions = UnusedSkipTokenOptions<
  Expansion,
  Error,
  Expansion,
  ExpansionQueryKey
> &
  QueryKeyWithDataTag<ExpansionQueryKey, Expansion, Error>;

export const expansionKey = (expansionId: string): ExpansionQueryKey => [
  "tcgdex",
  tcgdexLanguage,
  "expansions",
  expansionId,
];

export const expansionQueryOptions = (expansionId: string): ExpansionQueryOptions =>
  queryOptions({
    queryFn: async ({ signal }): Promise<Expansion> => {
      const json = await fetchTcgdex(`/sets/${encodeURIComponent(expansionId)}`, signal);
      return toExpansion(parseTcgdexSet(json, expansionId));
    },
    queryKey: expansionKey(expansionId),
    retry: shouldRetryTcgdex,
  });
