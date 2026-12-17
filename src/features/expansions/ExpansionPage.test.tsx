import { QueryClient } from "@tanstack/react-query";
import { screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import { renderWithRouter } from "@/test/renderWithRouter";

import { ExpansionPage } from "./ExpansionPage";
import { expansionQueryOptions } from "./queries";

vi.mock(import("@tanstack/react-router"), async (original) => ({
  ...(await original()),
  useParams: vi.fn().mockReturnValue({ expansionId: "30th" }),
}));

it("affiche ensemble cartes illustrées, Mew et réimpressions sans image", async () => {
  const client = new QueryClient();

  client.setQueryData(expansionQueryOptions("30th").queryKey, {
    cards: [
      {
        id: "30th-001",
        image: `/catalog/fr/images/${"a".repeat(64)}.webp`,
        name: "Noeunoeuf",
        number: "001",
      },
      { id: "30th-R", image: null, name: "Mew", number: "R" },
      { id: "30th-c-001", image: null, name: "Pikachu", number: "001" },
    ],
    id: "30th",
    name: "30ᵉ Anniversaire",
  });
  renderWithRouter(<ExpansionPage />, client);

  expect(await screen.findByRole("link", { name: "Retour aux extensions" })).toHaveAttribute(
    "href",
    "/",
  );
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("30ᵉ Anniversaire");
  expect(screen.getAllByRole("listitem")).toHaveLength(3);
  expect(screen.getByRole("img")).toHaveAccessibleName("Noeunoeuf · 001");
  expect(screen.getByText("Mew")).toBeVisible();
  expect(screen.getByText("Pikachu")).toBeVisible();
});
