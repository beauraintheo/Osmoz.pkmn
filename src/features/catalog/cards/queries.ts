import { queryOptions } from "@tanstack/react-query";

import type { CardSet } from "../catalog";
import { type CardQueryKey, cardKey, type TcgdexQueryOptions } from "../queryKeys";
import { fetchTcgdex, shouldRetryTcgdex } from "../tcgdexClient";
import { toCard } from "./mappers";
import { type Card, parseCard } from "./schemas";

export const cardQueryOptions = (
  { catalog, id: setId }: CardSet,
  cardId: string,
): TcgdexQueryOptions<Card, CardQueryKey> =>
  queryOptions({
    queryFn: async ({ signal }): Promise<Card> => {
      const json = await fetchTcgdex(`/cards/${encodeURIComponent(cardId)}`, signal);
      return toCard(parseCard(json, setId, cardId), catalog);
    },
    queryKey: cardKey(catalog, setId, cardId),
    retry: shouldRetryTcgdex,
  });
