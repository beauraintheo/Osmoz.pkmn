import { describe, expect, it } from "vitest";

import pocketCard001 from "@/test/fixtures/tcgdex/A1/001.json";
import pocketCard283 from "@/test/fixtures/tcgdex/A1/283.json";
import card001 from "@/test/fixtures/tcgdex/me05/001.json";
import card001NoImage from "@/test/fixtures/tcgdex/me05/001-sans-image.simule.json";
import card004 from "@/test/fixtures/tcgdex/me05/004.json";
import card084 from "@/test/fixtures/tcgdex/me05/084.json";
import card120 from "@/test/fixtures/tcgdex/me05/120.json";

import type { Catalog } from "../catalog";
import { toCard } from "./mappers";
import { type Card, type CardVersion, tcgdexCardSchema } from "./schemas";

const mapCard = (json: unknown, catalog: Catalog): Card =>
  toCard(tcgdexCardSchema.parse(json), catalog);

const physicalVersions = (json: unknown): CardVersion[] | null => {
  const card = mapCard(json, "physical");
  return card.catalog === "physical" ? card.versions : null;
};

describe("toCard", () => {
  it("maps a physical card and its versions", () => {
    expect(mapCard(card001, "physical")).toEqual({
      catalog: "physical",
      category: "Pokémon",
      id: "me05-001",
      illustrator: null,
      image: {
        high: "https://assets.tcgdex.net/fr/me/me05/001/high.webp",
        low: "https://assets.tcgdex.net/fr/me/me05/001/low.webp",
      },
      name: "Tropius",
      number: "001",
      rarity: "Commune",
      setId: "me05",
      versions: [
        {
          cardId: "me05-001",
          finish: "normal",
          foil: null,
          key: "me05-001:normal",
          stamps: [],
          variantId: "endfynwn4n10gzq",
        },
        {
          cardId: "me05-001",
          finish: "reverse",
          foil: null,
          key: "me05-001:reverse",
          stamps: [],
          variantId: "cm4kqul3x1bwlz1f",
        },
      ],
    });
  });

  it("distinguishes cards sharing the same variantId", () => {
    const keys = [card004, card120].flatMap(
      (json) => physicalVersions(json)?.map((version) => version.key) ?? [],
    );

    expect(keys).toEqual(["me05-004:holo", "me05-120:holo"]);
  });

  it("keeps the three finishes of a card in API order", () => {
    expect(physicalVersions(card084)?.map((version) => version.finish)).toEqual([
      "holo",
      "reverse",
      "normal",
    ]);
  });

  it("distinguishes stamped and foil versions of the same finish", () => {
    const versions = physicalVersions({
      ...card001,
      variants_detailed: [
        { type: "Holo", variantId: "a" },
        { stamp: ["pre-release"], type: "Holo", variantId: "a" },
        { foil: "cosmos", type: "Holo", variantId: "a" },
      ],
    });

    expect(versions?.map((version) => version.key)).toEqual([
      "me05-001:holo",
      "me05-001:holo:stamp=pre-release",
      "me05-001:holo:foil=cosmos",
    ]);
  });

  it("keeps unknown versions as null instead of guessing them", () => {
    const { variants_detailed: _, ...withoutVersions } = card001;

    expect(physicalVersions(withoutVersions)).toBeNull();
  });

  it("returns a null image when the card has none", () => {
    expect(mapCard(card001NoImage, "physical").image).toBeNull();
  });

  it("maps a Pocket card with its boosters", () => {
    expect(mapCard(pocketCard001, "pocket")).toMatchObject({
      boosters: [{ id: "boo_A1-mewtwo", name: "Mewtwo" }],
      catalog: "pocket",
      id: "A1-001",
      illustrator: "Narumi Sato",
      number: "001",
      setId: "A1",
    });
  });

  it("keeps a Pocket card found in no booster as an empty list", () => {
    expect(mapCard(pocketCard283, "pocket")).toMatchObject({ boosters: [], name: "Mew" });
  });

  it("keeps unknown Pocket boosters as null", () => {
    const { boosters: _, ...withoutBoosters } = pocketCard001;

    expect(mapCard(withoutBoosters, "pocket")).toMatchObject({ boosters: null });
  });
});
