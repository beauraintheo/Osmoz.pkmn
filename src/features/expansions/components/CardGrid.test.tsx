import { render, screen, within } from "@testing-library/react";
import { expect, it } from "vitest";

import type { Card } from "../mappers";
import { CardGrid } from "./CardGrid";

const cards: Card[] = Array.from({ length: 8 }, (_, index) => ({
  id: `x-${index + 1}`,
  image: {
    high: `https://img.test/${index + 1}/high.webp`,
    low: `https://img.test/${index + 1}/low.webp`,
  },
  name: `Carte ${index + 1}`,
  number: String(index + 1),
}));

it("rend une carte par élément, dans l’ordre reçu", () => {
  render(<CardGrid cards={cards} />);

  const items = within(screen.getByRole("list", { name: "Cartes de l’extension" })).getAllByRole(
    "listitem",
  );
  expect(items).toHaveLength(8);
  expect(screen.getAllByRole("img").map((img) => img.getAttribute("alt"))).toEqual(
    cards.map((card) => `${card.name} · ${card.number}`),
  );
});

it("ne charge en priorité que les premières cartes", () => {
  render(<CardGrid cards={cards} />);

  const loading = screen.getAllByRole("img").map((img) => img.getAttribute("loading"));
  expect(loading.slice(0, 6)).toEqual(Array(6).fill("eager"));
  expect(loading.slice(6)).toEqual(["lazy", "lazy"]);
});
