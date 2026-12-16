import { describe, expect, it } from "vitest";

import setFixture from "@/test/fixtures/tcgdex/sv03.5/set.json";

import { type Expansion, toCard, toExpansion } from "./mappers";
import { tcgdexSetSchema } from "./schemas";

const mapSet = (json: unknown): Expansion => toExpansion(tcgdexSetSchema.parse(json));

describe("toExpansion", () => {
  it("keeps the 207 cards of 151 in API order", () => {
    const set = mapSet(setFixture);

    expect(set).toMatchObject({
      availability: "available",
      cardCount: 207,
      name: "151",
    });
    expect(set.cards).toHaveLength(207);
    expect(set.cards.at(0)).toEqual({
      id: "sv03.5-001",
      image: {
        high: "https://assets.tcgdex.net/fr/sv/sv03.5/001/high.webp",
        low: "https://assets.tcgdex.net/fr/sv/sv03.5/001/low.webp",
      },
      name: "Bulbizarre",
      number: "001",
    });
    expect(set.cards.at(-1)?.number).toBe("207");
  });

  it("does not reorder cards", () => {
    const cards = [
      { id: "x-TG02", localId: "TG02", name: "B" },
      { id: "x-010", localId: "010", name: "A" },
    ];
    const set = mapSet({ ...setFixture, cards });

    expect(set.cards.map((card) => card.number)).toEqual(["TG02", "010"]);
  });

  it("keeps a card without image with a null image", () => {
    const set = mapSet({
      ...setFixture,
      cards: [{ id: "sv03.5-001", localId: "001", name: "Bulbizarre" }],
    });

    expect(set.cards.at(0)?.image).toBeNull();
  });

  it("flags a set announcing cards but listing none as unavailable", () => {
    expect(mapSet({ ...setFixture, cards: [] }).availability).toBe("unavailable");
  });

  it("keeps an empty set with a zero total available", () => {
    const set = mapSet({ ...setFixture, cardCount: { total: 0 }, cards: [] });

    expect(set.availability).toBe("available");
  });
});

describe("toCard", () => {
  it("keeps the printed number distinct from the provider id", () => {
    expect(toCard({ id: "x-TG02", localId: "TG02", name: "Carte" })).toEqual({
      id: "x-TG02",
      image: null,
      name: "Carte",
      number: "TG02",
    });
  });
});
