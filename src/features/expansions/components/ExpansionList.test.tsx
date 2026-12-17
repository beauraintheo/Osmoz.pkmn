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

const logo = `/catalog/fr/images/${"b".repeat(64)}.webp`;
const symbol = `/catalog/fr/images/${"c".repeat(64)}.webp`;

it("affiche le code plutôt que le symbole", async () => {
  renderWithRouter(<ExpansionList expansions={[{ ...expansion, logo, symbol }]} />);

  const link = await screen.findByRole("link", { name: "151" });

  expect(link).toHaveTextContent(/^MEW151$/);
  expect(Array.from(link.querySelectorAll("img"), (img) => img.getAttribute("src"))).toEqual([
    logo,
  ]);
});

it("privilégie le logo et affiche le symbole sans code", async () => {
  renderWithRouter(
    <ExpansionList expansions={[{ ...expansion, code: undefined, logo, symbol }]} />,
  );

  const link = await screen.findByRole("link", { name: "151" });

  expect(link.textContent).toBe("151");
  expect(Array.from(link.querySelectorAll("img"), (img) => img.getAttribute("src"))).toEqual([
    symbol,
    logo,
  ]);
});
