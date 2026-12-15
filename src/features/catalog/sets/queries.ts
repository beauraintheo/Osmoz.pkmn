import { queryOptions } from "@tanstack/react-query";

import type { CardSet } from "../catalog";
import { type SetQueryKey, setKey, type TcgdexQueryOptions } from "../queryKeys";
import { fetchTcgdex, shouldRetryTcgdex } from "../tcgdexClient";
import { toCardSet } from "./mappers";
import { type CardSetRef, parseCardSet } from "./schemas";

export const pilotCardSet: CardSetRef = { catalog: "physical", setId: "me05" };

export const cardSetQueryOptions = ({
  catalog,
  setId,
}: CardSetRef): TcgdexQueryOptions<CardSet, SetQueryKey> =>
  queryOptions({
    queryFn: async ({ signal }): Promise<CardSet> => {
      const json = await fetchTcgdex(`/sets/${encodeURIComponent(setId)}`, signal);
      return toCardSet(parseCardSet(json, { catalog, setId }), catalog);
    },
    queryKey: setKey(catalog, setId),
    retry: shouldRetryTcgdex,
  });
