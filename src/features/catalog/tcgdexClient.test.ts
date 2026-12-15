import { afterEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";

import { fetchTcgdex, shouldRetryTcgdex, TcgdexError } from "./tcgdexClient";

const zodError = (): Error => {
  const result = z.string().safeParse(1);
  return result.success ? new Error("unexpected") : result.error;
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("fetchTcgdex", () => {
  it("requests the French API and returns the JSON body", async () => {
    const fetchMock = vi.fn().mockResolvedValue(Response.json({ id: "me05" }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(fetchTcgdex("/sets/me05")).resolves.toEqual({ id: "me05" });
    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.tcgdex.net/v2/fr/sets/me05",
      expect.objectContaining({ headers: { Accept: "application/json" } }),
    );
  });

  it("throws a TcgdexError with the HTTP status", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status: 404 })));

    const error = await fetchTcgdex("/cards/me05-999").catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(TcgdexError);
    expect(error).toMatchObject({ path: "/cards/me05-999", status: 404 });
  });

  it("lets network failures through", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));

    await expect(fetchTcgdex("/sets/me05")).rejects.toThrow("Failed to fetch");
  });
});

describe("shouldRetryTcgdex", () => {
  it("retries a server error once", () => {
    const error = new TcgdexError("/sets/me05", 503);

    expect(shouldRetryTcgdex(0, error)).toBe(true);
    expect(shouldRetryTcgdex(1, error)).toBe(false);
  });

  it("retries a network failure once", () => {
    expect(shouldRetryTcgdex(0, new TypeError("Failed to fetch"))).toBe(true);
  });

  it("does not retry a client error", () => {
    expect(shouldRetryTcgdex(0, new TcgdexError("/cards/x", 404))).toBe(false);
  });

  it("does not retry an invalid response", () => {
    expect(shouldRetryTcgdex(0, zodError())).toBe(false);
  });
});
