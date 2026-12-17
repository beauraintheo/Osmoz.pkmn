import { expect, it } from "vitest";

import { type CatalogCard, cardSchema, parseExpansion } from "./schemas";

const card = { id: "30th-R", image: null, name: "Mew", number: "R" };
const catalog = { cards: [card], id: "30th", name: "30ᵉ Anniversaire" };

it("valide une carte indépendamment de son extension", () => {
  const validated: CatalogCard = cardSchema.parse({ ...card, name: "  Mew  " });

  expect(validated).toEqual(card);
  expect(() => cardSchema.parse({ ...card, number: "" })).toThrow();
});

it("préserve les numéros non numériques sans confondre deux cartes du même nom", () => {
  const cards = [card, { ...card, id: "30th-G", number: "G" }];

  expect(parseExpansion({ ...catalog, cards }, "30th").cards).toEqual(cards);
});
it("rejette doublons, liens externes et listes vides", () => {
  expect(() => parseExpansion({ ...catalog, cards: [card, card] }, "30th")).toThrow();
  expect(() => parseExpansion({ ...catalog, cards: [] }, "30th")).toThrow();
  expect(() =>
    parseExpansion(
      { ...catalog, cards: [{ ...card, image: "https://example.org/R.webp" }] },
      "30th",
    ),
  ).toThrow();
});
