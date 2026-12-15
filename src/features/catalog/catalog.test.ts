import { expect, it } from "vitest";

import { tcgdexCardBriefSchema, toCardSummary } from "./catalog";

it("keeps a printed number distinct from the provider id", () => {
  const brief = tcgdexCardBriefSchema.parse({ id: "x-TG02", localId: "TG02", name: "  Carte  " });
  expect(toCardSummary(brief)).toEqual({
    id: "x-TG02",
    image: null,
    name: "Carte",
    number: "TG02",
  });
});
