import { describe, expect, it } from "vitest";

import setFixture from "@/test/fixtures/tcgdex/sv03.5/set.json";

import { parseTcgdexSet, tcgdexCardSchema } from "./schemas";

const setId = "sv03.5";

describe("parseTcgdexSet", () => {
  it("rejects duplicate card ids", () => {
    const duplicate = { id: "me05-001", localId: "001", name: "Tropius" };

    expect(() => parseTcgdexSet({ ...setFixture, cards: [duplicate, duplicate] }, setId)).toThrow(
      "Duplicate card id",
    );
  });

  it("rejects a card without name", () => {
    expect(() =>
      parseTcgdexSet({ ...setFixture, cards: [{ id: "me05-001", localId: "001" }] }, setId),
    ).toThrow();
  });

  it("rejects a numeric card number", () => {
    expect(() =>
      parseTcgdexSet(
        { ...setFixture, cards: [{ id: "me05-001", localId: 1, name: "Tropius" }] },
        setId,
      ),
    ).toThrow();
  });
});

describe("tcgdexCardSchema", () => {
  it("trims the card name", () => {
    expect(tcgdexCardSchema.parse({ id: "x-TG02", localId: "TG02", name: "  Carte  " }).name).toBe(
      "Carte",
    );
  });
});
