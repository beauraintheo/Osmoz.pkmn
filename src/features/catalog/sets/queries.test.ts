import { QueryClient } from "@tanstack/react-query";
import { afterEach, describe, expect, it, vi } from "vitest";

import me05Set from "@/test/fixtures/tcgdex/me05/set.json";

import { TcgdexError } from "../tcgdexClient";
import { cardSetQueryOptions, pilotCardSet } from "./queries";

const createQueryClient = (): QueryClient =>
  new QueryClient({ defaultOptions: { queries: { retryDelay: 0 } } });

const stubFetch = (responses: Record<string, Response>): ReturnType<typeof vi.fn> => {
  const fetchMock = vi.fn(
    async (url: string) => responses[url] ?? new Response(null, { status: 404 }),
  );
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
};

const setUrl = "https://api.tcgdex.net/v2/fr/sets/me05";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("cardSetQueryOptions", () => {
  it("keys the set by language, catalog, set and resource", () => {
    expect(cardSetQueryOptions(pilotCardSet).queryKey).toEqual([
      "tcgdex",
      "fr",
      "physical",
      "me05",
      "set",
    ]);
  });

  it("separates the physical and Pocket catalogs in the cache", () => {
    const pocket = cardSetQueryOptions({ catalog: "pocket", setId: "me05" });

    expect(pocket.queryKey).not.toEqual(cardSetQueryOptions(pilotCardSet).queryKey);
  });

  it("loads and validates the pilot set", async () => {
    stubFetch({ [setUrl]: Response.json(me05Set) });

    const set = await createQueryClient().query(cardSetQueryOptions(pilotCardSet));

    expect(set.name).toBe("Nuit Noire");
    expect(set.cards).toHaveLength(120);
  });

  it("does not retry an invalid response", async () => {
    const fetchMock = stubFetch({ [setUrl]: Response.json({ ...me05Set, name: "" }) });

    await expect(createQueryClient().query(cardSetQueryOptions(pilotCardSet))).rejects.toThrow();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("rejects a different set before storing it in the cache", async () => {
    const fetchMock = stubFetch({ [setUrl]: Response.json({ ...me05Set, id: "me04" }) });
    const client = createQueryClient();
    const options = cardSetQueryOptions(pilotCardSet);

    await expect(client.query(options)).rejects.toThrow("Unexpected set id");
    expect(client.getQueryData(options.queryKey)).toBeUndefined();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("does not retry malformed JSON", async () => {
    const fetchMock = stubFetch({ [setUrl]: new Response("{") });

    await expect(
      createQueryClient().query(cardSetQueryOptions(pilotCardSet)),
    ).rejects.toBeInstanceOf(SyntaxError);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("retries a server error once", async () => {
    const fetchMock = vi.fn(async () => new Response(null, { status: 503 }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(
      createQueryClient().query(cardSetQueryOptions(pilotCardSet)),
    ).rejects.toBeInstanceOf(TcgdexError);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
