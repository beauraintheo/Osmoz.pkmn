import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";

import setFixture from "@/test/fixtures/tcgdex/sv03.5/set.json";

import { ExpansionPage } from "./ExpansionPage";
import { toExpansion } from "./mappers";
import { expansionQueryOptions, featuredExpansionId } from "./queries";
import { parseTcgdexSet } from "./schemas";

const renderExpansion = (json: unknown): void => {
  const client = new QueryClient();

  client.setQueryData(
    expansionQueryOptions(featuredExpansionId).queryKey,
    toExpansion(parseTcgdexSet(json, featuredExpansionId)),
  );
  render(
    <QueryClientProvider client={client}>
      <ExpansionPage />
    </QueryClientProvider>,
  );
};

it("affiche le nom de l’extension et toutes ses cartes dans l’ordre de l’API", () => {
  renderExpansion(setFixture);

  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("151");
  const cards = screen.getAllByRole("img");
  expect(cards).toHaveLength(207);
  expect(cards.at(0)).toHaveAccessibleName("Bulbizarre · 001");
  expect(cards.at(-1)).toHaveAccessibleName(/207$/);
  expect(screen.queryByRole("button")).toBeNull();
});

it("signale une extension dont l’API ne liste pas encore les cartes", () => {
  renderExpansion({ ...setFixture, cards: [] });

  expect(screen.getByRole("status")).toHaveTextContent("pas encore disponibles");
  expect(screen.queryByRole("list")).toBeNull();
});
