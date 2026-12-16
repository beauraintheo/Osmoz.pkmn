import { QueryClient } from "@tanstack/react-query";
import { afterEach, describe, expect, it, vi } from "vitest";

import setFixture from "@/test/fixtures/tcgdex/sv03.5/set.json";

import { expansionKey, expansionQueryOptions, featuredExpansionId } from "./queries";
import { TcgdexError } from "./tcgdexClient";

const createQueryClient = (): QueryClient =>
  new QueryClient({ defaultOptions: { queries: { retryDelay: 0 } } });

const stubFetch = (responses: Record<string, Response>): ReturnType<typeof vi.fn> => {
  const fetchMock = vi.fn(
    async (url: string) => responses[url] ?? new Response(null, { status: 404 }),
  );
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
};

const setUrl = "https://api.tcgdex.net/v2/fr/sets/sv03.5";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("expansionQueryOptions", () => {
  it("keys the expansion by language and id", () => {
    expect(expansionQueryOptions(featuredExpansionId).queryKey).toEqual([
      "tcgdex",
      "fr",
      "expansions",
      "sv03.5",
    ]);
    expect(expansionKey("sv03.5")).not.toEqual(expansionKey("me05"));
  });

  it("loads and validates the featured expansion", async () => {
    stubFetch({ [setUrl]: Response.json(setFixture) });

    const expansion = await createQueryClient().query(expansionQueryOptions(featuredExpansionId));

    expect(expansion.name).toBe("151");
    expect(expansion.cards).toHaveLength(207);
  });

  it("does not retry an invalid response", async () => {
    const fetchMock = stubFetch({ [setUrl]: Response.json({ ...setFixture, name: "" }) });

    await expect(
      createQueryClient().query(expansionQueryOptions(featuredExpansionId)),
    ).rejects.toThrow();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("rejects a different expansion before storing it in the cache", async () => {
    const fetchMock = stubFetch({ [setUrl]: Response.json({ ...setFixture, id: "me04" }) });
    const client = createQueryClient();
    const options = expansionQueryOptions(featuredExpansionId);

    await expect(client.query(options)).rejects.toThrow("Unexpected set id");
    expect(client.getQueryData(options.queryKey)).toBeUndefined();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("does not retry malformed JSON", async () => {
    const fetchMock = stubFetch({ [setUrl]: new Response("{") });

    await expect(
      createQueryClient().query(expansionQueryOptions(featuredExpansionId)),
    ).rejects.toBeInstanceOf(SyntaxError);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("retries a server error once", async () => {
    const fetchMock = vi.fn(async () => new Response(null, { status: 503 }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(
      createQueryClient().query(expansionQueryOptions(featuredExpansionId)),
    ).rejects.toBeInstanceOf(TcgdexError);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
