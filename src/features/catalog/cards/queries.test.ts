import { QueryClient } from "@tanstack/react-query";
import { afterEach, describe, expect, it, vi } from "vitest";

import pocketCard from "@/test/fixtures/tcgdex/A1/001.json";
import card001 from "@/test/fixtures/tcgdex/me05/001.json";
import me05Set from "@/test/fixtures/tcgdex/me05/set.json";

import type { CardSet } from "../catalog";
import { cardQueryOptions, cardSetQueryOptions, pilotCardSet } from "../index";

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
const cardUrl = "https://api.tcgdex.net/v2/fr/cards/me05-001";

const loadPilotSet = async (): Promise<CardSet> => {
  stubFetch({ [setUrl]: Response.json(me05Set) });
  return createQueryClient().query(cardSetQueryOptions(pilotCardSet));
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("cardQueryOptions", () => {
  it("keys a card under its set", async () => {
    const set = await loadPilotSet();
    expect(cardQueryOptions(set, card001.id).queryKey).toEqual([
      "tcgdex",
      "fr",
      "physical",
      "me05",
      "card",
      "me05-001",
    ]);
  });

  it("uses the validated Pocket set for the card without refetching the list", async () => {
    const pocket = { catalog: "pocket", setId: "A1" } as const;
    const fetchMock = stubFetch({
      "https://api.tcgdex.net/v2/fr/cards/A1-001": Response.json(pocketCard),
      "https://api.tcgdex.net/v2/fr/sets/A1": Response.json({
        cardCount: { official: 1, total: 1 },
        cards: [pocketCard],
        id: "A1",
        name: "Puissance Génétique",
        serie: { id: "tcgp" },
      }),
    });
    const client = createQueryClient();
    const pocketSet = await client.query(cardSetQueryOptions(pocket));
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const card = await client.query(cardQueryOptions(pocketSet, pocketCard.id));
    expect(card).toMatchObject({ boosters: pocketCard.boosters, catalog: "pocket" });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("loads a card on demand", async () => {
    const set = await loadPilotSet();
    const fetchMock = stubFetch({ [cardUrl]: Response.json(card001) });

    const card = await createQueryClient().query(cardQueryOptions(set, card001.id));

    expect(card).toMatchObject({ catalog: "physical", name: "Tropius" });
    expect(fetchMock).toHaveBeenCalledWith(cardUrl, expect.anything());
  });

  it.each([
    { body: { ...card001, id: "me05-002" }, message: "Unexpected card id" },
    {
      body: { ...card001, set: { id: "A1", name: "Puissance Génétique" } },
      message: "Unexpected set id",
    },
  ])("rejects mismatched card data before caching it ($message)", async ({ body, message }) => {
    const set = await loadPilotSet();
    const fetchMock = stubFetch({ [cardUrl]: Response.json(body) });
    const client = createQueryClient();
    const options = cardQueryOptions(set, card001.id);

    await expect(client.query(options)).rejects.toThrow(message);
    expect(client.getQueryData(options.queryKey)).toBeUndefined();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("does not retry a missing card", async () => {
    const set = await loadPilotSet();
    const fetchMock = stubFetch({});

    await expect(
      createQueryClient().query(cardQueryOptions(set, card001.id)),
    ).rejects.toMatchObject({ status: 404 });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("leaves the set usable when a card fails", async () => {
    stubFetch({
      [cardUrl]: Response.json({ ...card001, name: undefined }),
      [setUrl]: Response.json(me05Set),
    });
    const queryClient = createQueryClient();
    const setOptions = cardSetQueryOptions(pilotCardSet);

    const loadedSet = await queryClient.query(setOptions);
    await expect(queryClient.query(cardQueryOptions(loadedSet, card001.id))).rejects.toThrow();

    expect(queryClient.getQueryState(setOptions.queryKey)?.status).toBe("success");
    expect(queryClient.getQueryData(setOptions.queryKey)?.cards).toHaveLength(120);
  });
});
