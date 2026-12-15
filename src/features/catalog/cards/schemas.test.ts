import { describe, expect, it } from "vitest";

import card001 from "@/test/fixtures/tcgdex/me05/001.json";

import { parseCard } from "./schemas";

describe("parseCard", () => {
  it("rejects a card without set", () => {
    const { set: _, ...withoutSet } = card001;

    expect(() => parseCard(withoutSet, card001.set.id, "me05-001")).toThrow();
  });
});
