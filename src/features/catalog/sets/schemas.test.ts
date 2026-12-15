import { describe, expect, it } from "vitest";

import me05Set from "@/test/fixtures/tcgdex/me05/set.json";

import { parseCardSet } from "./schemas";

const physical = { catalog: "physical", setId: "me05" } as const;

describe("parseCardSet", () => {
  it("rejects duplicate card ids", () => {
    const duplicate = { id: "me05-001", localId: "001", name: "Tropius" };

    expect(() => parseCardSet({ ...me05Set, cards: [duplicate, duplicate] }, physical)).toThrow(
      "Duplicate card id",
    );
  });

  it("rejects a card without name", () => {
    expect(() =>
      parseCardSet({ ...me05Set, cards: [{ id: "me05-001", localId: "001" }] }, physical),
    ).toThrow();
  });

  it("rejects a numeric card number", () => {
    expect(() =>
      parseCardSet(
        { ...me05Set, cards: [{ id: "me05-001", localId: 1, name: "Tropius" }] },
        physical,
      ),
    ).toThrow();
  });

  it("rejects an extension without a series identifier", () => {
    expect(() => parseCardSet({ ...me05Set, serie: undefined }, physical)).toThrow();
  });

  it("rejects a set from the wrong catalog", () => {
    expect(() => parseCardSet(me05Set, { catalog: "pocket", setId: "me05" })).toThrow(
      "Unexpected catalog",
    );
  });
});
