import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { expect, it, vi } from "vitest";

import { CardPreview } from "./CardPreview";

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
