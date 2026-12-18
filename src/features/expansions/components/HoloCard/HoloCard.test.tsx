import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { HoloCard } from "./HoloCard";

const card = {
  category: "Pokémon",
  id: "sv03.5-199",
  image: "/catalog/fr/images/199.webp",
  name: "Dracaufeu-ex",
  number: "199",
  rarity: "Illustration spéciale rare",
  stage: "Niveau 2",
};

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const surfaceOf = (): HTMLElement => {
  const surface = screen.getByRole("img", { name: "Dracaufeu-ex · 199" }).closest(".card");

  if (!(surface instanceof HTMLElement)) {
    throw new Error("Carte manquante");
  }

  return surface;
};

it("décrit l’effet attendu par la rareté et la version", () => {
  const { rerender } = render(<HoloCard card={card} variant="holo" />);

  expect(surfaceOf()).toHaveAttribute("data-rarity", "none");
  expect(surfaceOf()).toHaveAttribute("data-subtypes", "stage 2");
  expect(surfaceOf()).toHaveAttribute("data-supertype", "pokémon");

  rerender(<HoloCard card={{ ...card, rarity: "Commune" }} variant="reverse" />);

  expect(surfaceOf()).toHaveAttribute("data-rarity", "common reverse holo");
});

it("anime le reflet sous le pointeur puis revient au repos", () => {
  vi.useFakeTimers();
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
  render(<HoloCard card={card} variant="holo" />);

  const surface = surfaceOf();

  vi.spyOn(surface, "getBoundingClientRect").mockReturnValue(new DOMRect(10, 20, 200, 300));
  fireEvent.pointerMove(surface, { clientX: 160, clientY: 95, isPrimary: true });
  vi.advanceTimersToNextFrame();
  vi.advanceTimersToNextFrame();

  expect(Number(surface.style.getPropertyValue("--card-opacity"))).toBeGreaterThan(0);
  expect(Number.parseFloat(surface.style.getPropertyValue("--pointer-x"))).toBeGreaterThan(50);

  fireEvent.pointerLeave(surface);
  vi.advanceTimersByTime(60_000);

  expect(surface.style.getPropertyValue("--card-opacity")).toBe("0");
  expect(surface.style.getPropertyValue("--pointer-x")).toBe("50%");
});

it("reste immobile quand les animations sont réduites", () => {
  vi.useFakeTimers();
  vi.stubGlobal("matchMedia", () => ({ matches: true }));
  render(<HoloCard card={card} />);

  const surface = surfaceOf();

  fireEvent.pointerMove(surface, { clientX: 160, clientY: 95, isPrimary: true });
  vi.advanceTimersToNextFrame();

  expect(surface.style.getPropertyValue("--card-opacity")).toBe("");
});

it("affiche le nom quand l’illustration manque", () => {
  render(<HoloCard card={{ ...card, image: null }} />);

  expect(screen.getByText("Dracaufeu-ex")).toBeVisible();
  expect(screen.queryByRole("img")).not.toBeInTheDocument();
});
