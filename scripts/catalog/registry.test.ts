import { expect, it } from "vitest";

import { getDefinition, registry } from "./registry";

it("retrouve une extension du registre et refuse un identifiant inconnu", () => {
  const [first] = registry;

  expect(first && getDefinition(first.id)).toBe(first);
  expect(() => getDefinition("../../foo")).toThrow("Extension inconnue");
});
