import type { TcgdexCard, TcgdexSet } from "./schemas";

export interface CardImageUrls {
  high: string;
  low: string;
}

export interface Card {
  id: string;
  image: CardImageUrls | null;
  name: string;
  number: string;
}

export interface Expansion {
  availability: "available" | "unavailable";
  cardCount: number;
  cards: Card[];
  name: string;
}

export const toCard = (card: TcgdexCard): Card => ({
  id: card.id,
  image:
    card.image === undefined
      ? null
      : { high: `${card.image}/high.webp`, low: `${card.image}/low.webp` },
  name: card.name,
  number: card.localId,
});

export const toExpansion = (set: TcgdexSet): Expansion => ({
  availability: set.cardCount.total > 0 && set.cards.length === 0 ? "unavailable" : "available",
  cardCount: set.cardCount.total,
  cards: set.cards.map(toCard),
  name: set.name,
});
