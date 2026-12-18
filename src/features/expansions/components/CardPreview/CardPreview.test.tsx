import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, expect, it, vi } from "vitest";

import { CardPreview } from "./CardPreview";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it("annonce la carte affichée et transmet les commandes de navigation et de fermeture", () => {
  const ref = createRef<HTMLDialogElement>();
  const onClose = vi.fn();
  const onNavigate = vi.fn();
  const card = {
    id: "30th-001",
    image: "/catalog/fr/images/001.webp",
    name: "Noeunoeuf",
    number: "001",
  };

  render(<CardPreview ref={ref} card={card} onClose={onClose} onNavigate={onNavigate} />);

  const dialog = screen.getByRole("dialog", { hidden: true });

  expect(ref.current).toBe(dialog);

  dialog.setAttribute("open", "");

  expect(screen.getByRole("dialog", { name: "Aperçu de la carte" })).toBeVisible();
  expect(screen.getByRole("img", { name: "Noeunoeuf · 001" })).toBeVisible();
  expect(screen.getByText(/Noeunoeuf · 001. Flèches/)).toHaveAttribute("aria-live", "polite");

  fireEvent.keyDown(screen.getByRole("button", { name: "Fermer l’aperçu" }), { key: "ArrowRight" });

  expect(onNavigate).toHaveBeenCalledOnce();

  fireEvent(dialog, new Event("close"));

  expect(onClose).toHaveBeenCalledOnce();
});

const holoSurface = (name: string): Promise<Element> =>
  waitFor(() => {
    const surface = screen.getByRole("img", { hidden: true, name }).closest(".card");

    if (!surface) {
      throw new Error("Effet en cours de chargement");
    }

    return surface;
  });

it("propose les versions disponibles et applique l’effet choisi", async () => {
  const ref = createRef<HTMLDialogElement>();
  const onNavigate = vi.fn();
  const card = {
    category: "Pokémon",
    id: "sv03.5-025",
    image: "/catalog/fr/images/025.webp",
    name: "Pikachu",
    number: "025",
    rarity: "Commune",
    variants: ["normal" as const, "reverse" as const],
  };

  render(<CardPreview ref={ref} card={card} onClose={vi.fn()} onNavigate={onNavigate} />);
  ref.current?.setAttribute("open", "");

  const surface = await holoSurface("Pikachu · 025");

  const normal = screen.getByRole("button", { name: "Normale" });
  const reverse = screen.getByRole("button", { name: "Reverse" });

  expect(screen.getByRole("group", { name: "Version de la carte" })).toBeVisible();
  expect(normal).toHaveAttribute("aria-pressed", "true");
  expect(surface).toHaveAttribute("data-rarity", "common");

  fireEvent.click(reverse);

  expect(reverse).toHaveAttribute("aria-pressed", "true");
  expect(surface).toHaveAttribute("data-rarity", "common reverse holo");

  fireEvent.keyDown(reverse, { key: "ArrowRight" });

  expect(onNavigate).toHaveBeenCalledOnce();
});

it("masque le choix de version quand la carte n’en a qu’une", async () => {
  const card = {
    id: "sv03.5-199",
    image: "/catalog/fr/images/199.webp",
    name: "Dracaufeu-ex",
    number: "199",
    rarity: "Illustration spéciale rare",
    variants: ["holo" as const],
  };

  render(<CardPreview ref={createRef()} card={card} onClose={vi.fn()} onNavigate={vi.fn()} />);

  expect(await holoSurface("Dracaufeu-ex · 199")).toHaveAttribute("data-rarity", "none");
  expect(screen.queryByRole("group", { hidden: true })).not.toBeInTheDocument();
});
