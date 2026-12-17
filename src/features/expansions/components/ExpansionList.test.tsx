import { screen } from "@testing-library/react";
import { expect, it } from "vitest";

import { renderWithRouter } from "@/test/renderWithRouter";

import { ExpansionList } from "./ExpansionList";

const expansion = {
  code: "MEW",
  id: "sv03.5",
  name: "151",
};

it("affiche le nom sans carte de substitution si le logo manque", async () => {
  renderWithRouter(<ExpansionList expansions={[expansion]} />);

  const link = await screen.findByRole("link", { name: "151" });

  expect(link).toHaveTextContent(/^MEW151$/);
  expect(link).toHaveAttribute("href", "/extensions/sv03.5");
  expect(link.querySelector("img")).toBeNull();
});

it("privilégie le logo et remplace le code par le symbole", async () => {
  const logo = `/catalog/fr/images/${"b".repeat(64)}.webp`;
  const symbol = `/catalog/fr/images/${"c".repeat(64)}.webp`;

  renderWithRouter(<ExpansionList expansions={[{ ...expansion, logo, symbol }]} />);

  const link = await screen.findByRole("link", { name: "151" });

  expect(link.textContent).toBe("");
  expect(Array.from(link.querySelectorAll("img"), (img) => img.getAttribute("src"))).toEqual([
    symbol,
    logo,
  ]);
});
