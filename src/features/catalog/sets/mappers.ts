import { type CardSet, type Catalog, toCardSummary } from "../catalog";
import type { TcgdexSet } from "./schemas";

export const toCardSet = (set: TcgdexSet, catalog: Catalog): CardSet => ({
  availability: set.cardCount.total > 0 && set.cards.length === 0 ? "unavailable" : "available",
  cards: set.cards.map(toCardSummary),
  catalog,
  id: set.id,
  name: set.name,
  officialCount: set.cardCount.official,
  totalCount: set.cardCount.total,
});
