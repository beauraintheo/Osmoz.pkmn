import type { CatalogCard } from "@osmoztcg/catalog/schemas";
import { describe, expect, it } from "vitest";

import { defaultVariant, holoAttributes } from "./holoEffect";

const card = (details: Partial<CatalogCard>): CatalogCard => ({
  category: "Pokémon",
  id: "sv03.5-001",
  image: null,
  name: "Bulbizarre",
  number: "001",
  ...details,
});

describe("holoAttributes", () => {
  it.each([
    ["Commune", "normal", "common"],
    ["Commune", "reverse", "common reverse holo"],
    ["Peu Commune", "reverse", "common reverse holo"],
    ["peu commune", "holo", "rare holo"],
    ["Rare", "holo", "none"],
    ["Rare", "reverse", "none"],
    ["Illustration spéciale rare", "holo", "none"],
    ["Rareté inconnue", "holo", "none"],
  ] as const)("associe %s en version %s à l’effet %s", (rarity, variant, effect) => {
    expect(holoAttributes(card({ rarity }), variant).rarity).toBe(effect);
  });

  it("n’applique aucun effet sans rareté connue", () => {
    expect(holoAttributes(card({})).rarity).toBe("none");
  });

  it("traduit catégorie, stade et type de dresseur dans le vocabulaire des effets", () => {
    expect(holoAttributes(card({ rarity: "Commune", stage: "Niveau 2" }))).toEqual({
      number: "001",
      rarity: "common",
      subtypes: "stage 2",
      supertype: "pokémon",
      trainerGallery: false,
    });
    expect(
      holoAttributes(
        card({ category: "Dresseur", rarity: "Ultra Rare", trainerType: "Supporter" }),
      ),
    ).toMatchObject({ subtypes: "supporter", supertype: "trainer" });
    expect(holoAttributes(card({ category: "Énergie", stage: "Base" }))).toMatchObject({
      subtypes: "basic",
      supertype: "energy",
    });
  });

  it("reconnaît les galeries de dresseurs à leur numéro", () => {
    expect(holoAttributes(card({ number: "TG23" })).trainerGallery).toBe(true);
    expect(holoAttributes(card({ number: "GG01" })).trainerGallery).toBe(true);
    expect(holoAttributes(card({ number: "023" })).trainerGallery).toBe(false);
  });
});

describe("defaultVariant", () => {
  it("préfère la version holo, puis normale, puis reverse", () => {
    expect(defaultVariant(["normal", "holo", "reverse"])).toBe("holo");
    expect(defaultVariant(["reverse", "normal"])).toBe("normal");
    expect(defaultVariant(["reverse"])).toBe("reverse");
    expect(defaultVariant()).toBeUndefined();
  });
});
