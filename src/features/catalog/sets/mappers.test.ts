import { describe, expect, it } from "vitest";

import me05Set from "@/test/fixtures/tcgdex/me05/set.json";

import type { CardSet, Catalog } from "../catalog";
import { toCardSet } from "./mappers";
import { tcgdexSetSchema } from "./schemas";

const mapSet = (json: unknown, catalog: Catalog): CardSet =>
  toCardSet(tcgdexSetSchema.parse(json), catalog);

describe("toCardSet", () => {
  it("keeps the 120 cards of Nuit Noire in API order", () => {
    const set = mapSet(me05Set, "physical");

    expect(set).toMatchObject({
      availability: "available",
      catalog: "physical",
      id: "me05",
      name: "Nuit Noire",
      officialCount: 84,
      totalCount: 120,
    });
    expect(set.cards).toHaveLength(120);
    expect(set.cards.at(0)).toEqual({
      id: "me05-001",
      image: {
        high: "https://assets.tcgdex.net/fr/me/me05/001/high.webp",
        low: "https://assets.tcgdex.net/fr/me/me05/001/low.webp",
      },
      name: "Tropius",
      number: "001",
    });
    expect(set.cards.at(-1)?.number).toBe("120");
  });

  it("does not reorder cards", () => {
    const cards = [
      { id: "x-TG02", localId: "TG02", name: "B" },
      { id: "x-010", localId: "010", name: "A" },
    ];
    const set = mapSet({ ...me05Set, cards }, "physical");

    expect(set.cards.map((card) => card.number)).toEqual(["TG02", "010"]);
  });

  it("keeps a card without image with a null image", () => {
    const set = mapSet(
      { ...me05Set, cards: [{ id: "me05-001", localId: "001", name: "Tropius" }] },
      "physical",
    );

    expect(set.cards.at(0)?.image).toBeNull();
  });

  it("flags a set announcing cards but listing none as unavailable", () => {
    expect(mapSet({ ...me05Set, cards: [] }, "physical").availability).toBe("unavailable");
  });

  it("keeps an empty set with a zero total available", () => {
    const set = mapSet({ ...me05Set, cardCount: { official: 0, total: 0 }, cards: [] }, "physical");

    expect(set.availability).toBe("available");
  });
});
