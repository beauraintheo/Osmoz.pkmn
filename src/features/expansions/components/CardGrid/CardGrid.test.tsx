import type { CatalogCard } from "@osmoztcg/catalog/schemas";
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";

import { CardGrid } from "./CardGrid";

const cards: CatalogCard[] = Array.from({ length: 8 }, (_, index) => ({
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

it("traverse la grille en un seul arrêt et garde la dernière carte active", async () => {
  const user = userEvent.setup();

  render(
    <>
      <CardGrid cards={cards} />

      <button type="button">Suite</button>
    </>,
  );

  const grid = screen.getByRole("list");

  grid.style.gridTemplateColumns = "100px 100px 100px";

  const card = (number: number): HTMLElement =>
    screen.getByRole("button", { name: new RegExp(`Agrandir Carte ${number} ·`) });

  await user.tab();

  expect(card(1)).toHaveFocus();

  await user.keyboard("{ArrowDown}{End}");

  expect(card(6)).toHaveFocus();

  await user.keyboard("{Home}");

  expect(card(4)).toHaveFocus();

  grid.style.gridTemplateColumns = "80px 80px 80px 80px";

  await user.keyboard("{ArrowDown}");

  expect(card(8)).toHaveFocus();

  await user.tab();

  expect(screen.getByRole("button", { name: "Suite" })).toHaveFocus();

  await user.tab({ shift: true });

  expect(card(8)).toHaveFocus();

  await user.keyboard("{Control>}{Home}{/Control}");

  expect(card(1)).toHaveFocus();
});

it("ignore les images absentes ou cassées et préserve le focus après une erreur", async () => {
  const user = userEvent.setup();

  render(
    <CardGrid
      cards={cards.map((card, index) => (index === 1 ? { ...card, image: null } : card))}
    />,
  );

  await user.tab();

  fireEvent.error(screen.getByRole("img", { name: "Carte 1 · 1" }));

  expect(screen.getByRole("button", { name: "Agrandir Carte 3 · 3" })).toHaveFocus();

  await user.keyboard("{ArrowLeft}");

  expect(screen.getByRole("button", { name: "Agrandir Carte 3 · 3" })).toHaveFocus();
});

it("parcourt les aperçus et revient sur la dernière carte affichée", async () => {
  const user = userEvent.setup();

  render(
    <CardGrid
      cards={cards.map((card, index) => (index === 1 ? { ...card, image: null } : card))}
    />,
  );

  const dialog = screen.getByRole("dialog", { hidden: true });

  Object.defineProperty(dialog, "showModal", {
    value: (): void => {
      dialog.setAttribute("open", "");
      within(dialog).getByRole("button").focus();
    },
  });

  await user.tab();
  await user.keyboard("{Enter}{ArrowRight}");

  expect(within(dialog).getByRole("img", { name: "Carte 3 · 3" })).toBeVisible();

  await user.keyboard("{ArrowLeft}{ArrowLeft}");

  expect(within(dialog).getByRole("img", { name: "Carte 1 · 1" })).toBeVisible();

  await user.keyboard("{ArrowRight}");

  fireEvent(dialog, new Event("close"));

  expect(screen.getByRole("button", { name: "Agrandir Carte 3 · 3" })).toHaveFocus();
});

it.each([false, true])(
  "défile instantanément au bord le plus proche (touche maintenue %s)",
  (repeat) => {
    render(<CardGrid cards={cards} />);

    const first = screen.getByRole("button", { name: "Agrandir Carte 1 · 1" });
    const second = screen.getByRole("button", { name: "Agrandir Carte 2 · 2" });
    const scroll = vi.fn();
    const focus = vi.spyOn(second, "focus");

    Object.defineProperty(second, "scrollIntoView", { value: scroll });

    fireEvent.keyDown(first, { key: "ArrowRight", repeat });

    expect(second).toHaveFocus();
    expect(focus).toHaveBeenCalledWith({ preventScroll: true });
    expect(scroll).toHaveBeenCalledWith({
      behavior: "instant",
      block: "nearest",
      inline: "nearest",
    });
  },
);

it("alterne souris et clavier sans déplacer le point de reprise de la grille", async () => {
  const user = userEvent.setup();

  render(
    <>
      <button type="button">Avant</button>

      <CardGrid cards={cards} />
    </>,
  );

  const grid = screen.getByRole("list");
  const second = screen.getByRole("button", { name: "Agrandir Carte 2 · 2" });
  const third = screen.getByRole("button", { name: "Agrandir Carte 3 · 3" });

  await user.tab();
  await user.tab();
  await user.keyboard("{ArrowRight}");

  expect(second).toHaveFocus();

  await user.hover(third);

  expect(second).toHaveFocus();
  expect(grid).toHaveAttribute("data-input", "mouse");

  await user.keyboard("{ArrowRight}");

  expect(third).toHaveFocus();
  expect(grid).toHaveAttribute("data-input", "keyboard");

  await user.hover(second);
  await user.tab({ shift: true });
  await user.tab();

  expect(third).toHaveFocus();
  expect(grid).toHaveAttribute("data-input", "keyboard");
});
