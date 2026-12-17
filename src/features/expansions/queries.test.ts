import { QueryClient } from "@tanstack/react-query";
import { afterEach, expect, it, vi } from "vitest";

import { expansionQueryOptions } from "./queries";

const catalog = {
  cards: [{ id: "30th-R", image: null, name: "Mew", number: "R" }],
  id: "30th",
  name: "30ᵉ Anniversaire",
};
const options = expansionQueryOptions("30th");

afterEach(() => {
  vi.unstubAllGlobals();
});

it("charge exclusivement le JSON local français", async () => {
  const fetchMock = vi.fn(async () => Response.json(catalog));

  vi.stubGlobal("fetch", fetchMock);

  expect(await new QueryClient().query(options)).toEqual(catalog);
  expect(fetchMock).toHaveBeenCalledExactlyOnceWith("/catalog/fr/30th.json", expect.anything());
});
it("signale un catalogue manquant même si le serveur renvoie le HTML de la SPA", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => new Response("<html>", { headers: { "Content-Type": "text/html" } })),
  );

  await expect(new QueryClient().query(options)).rejects.toThrow("catalog:sync");
});
it("ne met pas en cache une autre extension", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => Response.json({ ...catalog, id: "30th-c" })),
  );

  const client = new QueryClient();

  await expect(client.query(options)).rejects.toThrow("Unexpected expansion id");
  expect(client.getQueryData(options.queryKey)).toBeUndefined();
});
