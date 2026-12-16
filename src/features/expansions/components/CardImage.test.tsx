import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it } from "vitest";

import type { Card } from "../mappers";
import { CardImage } from "./CardImage";

const card: Card = {
  id: "sv03.5-001",
  image: {
    high: "https://img.test/001/high.webp",
    low: "https://img.test/001/low.webp",
  },
  name: "Bulbizarre",
  number: "001",
};

it("propose la petite et la grande illustration selon la densité d’écran", () => {
  render(<CardImage card={card} priority={false} />);

  const image = screen.getByRole("img", { name: "Bulbizarre · 001" });
  expect(image).toHaveAttribute("src", card.image?.low);
  expect(image).toHaveAttribute(
    "srcset",
    "https://img.test/001/low.webp 245w, https://img.test/001/high.webp 600w",
  );
  expect(image).toHaveAttribute("loading", "lazy");
  expect(image).toHaveAttribute("decoding", "async");
});

it("charge en priorité une carte visible dès l’ouverture", () => {
  render(<CardImage card={card} priority />);

  expect(screen.getByRole("img")).toHaveAttribute("loading", "eager");
  expect(screen.getByRole("img")).toHaveAttribute("fetchpriority", "high");
});

it("affiche le nom et le numéro si l’illustration ne charge pas", () => {
  render(<CardImage card={card} priority={false} />);

  fireEvent.error(screen.getByRole("img"));

  expect(screen.queryByRole("img")).toBeNull();
  expect(screen.getByText("Bulbizarre · 001")).toBeVisible();
});

it("affiche le nom et le numéro pour une carte sans illustration", () => {
  render(<CardImage card={{ ...card, image: null }} priority={false} />);

  expect(screen.queryByRole("img")).toBeNull();
  expect(screen.getByText("Bulbizarre · 001")).toBeVisible();
});
