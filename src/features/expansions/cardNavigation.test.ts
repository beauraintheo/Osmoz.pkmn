import { expect, it } from "vitest";

import { cardDestination } from "./cardNavigation";

const available = [0, 1, 3, 5, 6, 7, 8, 9];

it("saute les cartes indisponibles et respecte la largeur de la grille", () => {
  expect(cardDestination(available, 1, "ArrowRight", 3)).toBe(3);
  expect(cardDestination(available, 3, "ArrowLeft", 3)).toBe(1);
  expect(cardDestination(available, 1, "ArrowDown", 3)).toBe(7);
  expect(cardDestination(available, 1, "ArrowDown", 4)).toBe(5);
  expect(cardDestination(available, 7, "ArrowUp", 3)).toBe(1);
  expect(cardDestination(available, 7, "ArrowDown", 3)).toBeUndefined();
  expect(cardDestination(available, 0, "ArrowLeft", 3)).toBeUndefined();
});

it("distingue les extrémités de ligne de celles de la grille", () => {
  expect(cardDestination(available, 5, "Home", 3)).toBe(3);
  expect(cardDestination(available, 3, "End", 3)).toBe(5);
  expect(cardDestination(available, 3, "Home", 3, true)).toBe(0);
  expect(cardDestination(available, 3, "End", 3, true)).toBe(9);
});
