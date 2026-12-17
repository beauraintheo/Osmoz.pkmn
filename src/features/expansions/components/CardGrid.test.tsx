import { fireEvent, render, screen, within } from "@testing-library/react";
import { expect, it } from "vitest";

import type { Card } from "../schemas";
import { CardGrid } from "./CardGrid";

const cards: Card[] = Array.from({ length: 8 }, (_, index) => ({
  id: `x-${index + 1}`,
  image: `/catalog/fr/images/${index}.webp`,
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

it("affiche dans l’aperçu l’image de la carte choisie", () => {
  render(<CardGrid cards={cards} />);
  const dialog = screen.getByRole("dialog", { hidden: true });
  Object.defineProperty(dialog, "showModal", {
    value: (): void => dialog.setAttribute("open", ""),
  });

  fireEvent.click(screen.getByRole("button", { name: "Agrandir Carte 3 · 3" }));

  const preview = within(screen.getByRole("dialog", { name: "Aperçu de la carte" }));
  expect(preview.getByRole("img", { name: "Carte 3 · 3" })).toHaveAttribute(
    "src",
    "/catalog/fr/images/2.webp",
  );
  expect(preview.getByRole("button", { name: "Fermer l’aperçu" })).toBeVisible();
});
