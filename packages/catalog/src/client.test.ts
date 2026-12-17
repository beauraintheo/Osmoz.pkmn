import { afterEach, expect, it, vi } from "vitest";

import { fetchExpansion, fetchExpansionList } from "./client";

afterEach(() => {
  vi.unstubAllGlobals();
});

it("refuse tout visuel hors du dossier du catalogue français", async () => {
  const logo = `/catalog/autre/images/${"a".repeat(64)}.webp`;
  const item = { id: "x", logo, name: "Test" };
  const mock = vi
    .fn()
    .mockResolvedValueOnce(Response.json([item]))
    .mockResolvedValueOnce(
      Response.json({ ...item, cards: [{ id: "x-1", image: logo, name: "Carte", number: "1" }] }),
    );

  vi.stubGlobal("fetch", mock);

  await expect(fetchExpansionList()).rejects.toThrow();
  await expect(fetchExpansion("x")).rejects.toThrow();
  expect(mock).toHaveBeenCalledWith("/catalog/fr/expansions.json", expect.anything());
  expect(mock).toHaveBeenCalledWith("/catalog/fr/x.json", expect.anything());
});
