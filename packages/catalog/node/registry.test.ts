import { expect, it } from "vitest";

import { getDefinition, loadRegistry } from "./registry";

it("retrouve une extension du registre et refuse un identifiant inconnu", () => {
  const [first] = loadRegistry();

  expect(first && getDefinition(first.id)).toEqual(first);
  expect(() => getDefinition("../../foo")).toThrow("Extension inconnue");
});
