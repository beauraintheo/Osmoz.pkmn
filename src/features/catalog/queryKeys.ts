import type { QueryKeyWithDataTag, UnusedSkipTokenOptions } from "@tanstack/react-query";

import type { Catalog } from "./catalog";
import { tcgdexLanguage } from "./tcgdexClient";

type SetKeyPrefix = readonly ["tcgdex", typeof tcgdexLanguage, Catalog, string];
export type SetQueryKey = readonly [...SetKeyPrefix, "set"];
export type CardQueryKey = readonly [...SetKeyPrefix, "card", string];

const setKeyPrefix = (catalog: Catalog, setId: string): SetKeyPrefix => [
  "tcgdex",
  tcgdexLanguage,
  catalog,
  setId,
];

export type TcgdexQueryOptions<
  TData,
  TKey extends SetQueryKey | CardQueryKey,
> = UnusedSkipTokenOptions<TData, Error, TData, TKey> & QueryKeyWithDataTag<TKey, TData, Error>;

export const setKey = (catalog: Catalog, setId: string): SetQueryKey => [
  ...setKeyPrefix(catalog, setId),
  "set",
];

export const cardKey = (catalog: Catalog, setId: string, cardId: string): CardQueryKey => [
  ...setKeyPrefix(catalog, setId),
  "card",
  cardId,
];
