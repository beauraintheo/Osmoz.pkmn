import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";

import { ExpansionPage } from "./ExpansionPage";
import { expansionQueryOptions, featuredExpansionId } from "./queries";

it("affiche ensemble cartes illustrées, Mew et réimpressions sans image", () => {
  const client = new QueryClient();
  client.setQueryData(expansionQueryOptions(featuredExpansionId).queryKey, {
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
  render(
    <QueryClientProvider client={client}>
      <ExpansionPage />
    </QueryClientProvider>,
  );
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("30ᵉ Anniversaire");
  expect(screen.getAllByRole("listitem")).toHaveLength(3);
  expect(screen.getByRole("img")).toHaveAccessibleName("Noeunoeuf · 001");
  expect(screen.getByText("Mew · R")).toBeVisible();
  expect(screen.getByText("Pikachu · 001")).toBeVisible();
});
