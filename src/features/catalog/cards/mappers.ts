import { type Catalog, toCardSummary } from "../catalog";
import type { Card, CardBase, CardVersion, TcgdexCard, TcgdexVariant } from "./schemas";

const toVersion = (cardId: string, variant: TcgdexVariant): CardVersion => {
  const finish = variant.type.toLowerCase();
  const stamps = variant.stamp ?? [];
  const foil = variant.foil ?? null;

  return {
    cardId,
    finish,
    foil,
    key: [
      cardId,
      finish,
      ...stamps.map((stamp) => `stamp=${stamp}`),
      ...(foil === null ? [] : [`foil=${foil}`]),
    ].join(":"),
    stamps,
    variantId: variant.variantId,
  };
};

export const toCard = (card: TcgdexCard, catalog: Catalog): Card => {
  const base: CardBase = {
    ...toCardSummary(card),
    category: card.category ?? null,
    illustrator: card.illustrator ?? null,
    rarity: card.rarity ?? null,
    setId: card.set.id,
  };

  return catalog === "pocket"
    ? { ...base, boosters: card.boosters ?? null, catalog }
    : {
        ...base,
        catalog,
        versions: card.variants_detailed?.map((variant) => toVersion(card.id, variant)) ?? null,
      };
};
