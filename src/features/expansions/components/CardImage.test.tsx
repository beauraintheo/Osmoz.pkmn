import type { CatalogCard } from "@osmoztcg/catalog/schemas";
import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it } from "vitest";

import { CardImage } from "./CardImage";

const card: CatalogCard = {
  id: "sv03.5-001",
  image: "/catalog/fr/images/001.webp",
  name: "Bulbizarre",
  number: "001",
};

it("charge l’illustration locale", () => {
  render(<CardImage card={card} priority={false} />);

  const image = screen.getByRole("img", { name: "Bulbizarre · 001" });

  expect(image).toHaveAttribute("src", card.image);
  expect(image).toHaveAttribute("loading", "lazy");
  expect(image).toHaveAttribute("decoding", "async");
});

it("charge en priorité une carte visible dès l’ouverture", () => {
  render(<CardImage card={card} priority />);

  expect(screen.getByRole("img")).toHaveAttribute("loading", "eager");
  expect(screen.getByRole("img")).toHaveAttribute("fetchpriority", "high");
});

it("affiche le nom et réserve le numéro aux lecteurs d’écran si l’illustration ne charge pas", () => {
  render(<CardImage card={card} priority={false} />);

  fireEvent.error(screen.getByRole("img"));

  expect(screen.queryByRole("img")).toBeNull();
  expect(screen.getByText("Bulbizarre")).toBeVisible();
  expect(screen.getByText("· 001")).toHaveClass("sr-only");
});

it("affiche le nom et réserve le numéro aux lecteurs d’écran pour une carte sans illustration", () => {
  render(<CardImage card={{ ...card, image: null }} priority={false} />);

  expect(screen.queryByRole("img")).toBeNull();
  expect(screen.getByText("Bulbizarre")).toBeVisible();
  expect(screen.getByText("· 001")).toHaveClass("sr-only");
});

it("retire le bouton d’aperçu si l’image ne charge pas", () => {
  render(<CardImage card={card} onPreview={(): void => undefined} priority />);

  expect(screen.getByRole("button", { name: "Agrandir Bulbizarre · 001" })).toBeVisible();

  fireEvent.error(screen.getByRole("img"));

  expect(screen.queryByRole("button")).toBeNull();
});
