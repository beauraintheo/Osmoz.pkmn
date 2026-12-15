import { expect, it } from "vitest";

import { cardKey, setKey } from "./queryKeys";

it("separates cards across extensions and catalogs", () => {
  expect(cardKey("physical", "me05", "001")).not.toEqual(cardKey("physical", "me04", "001"));
  expect(cardKey("physical", "me05", "001")).not.toEqual(cardKey("pocket", "me05", "001"));
  expect(cardKey("physical", "me05", "001")).not.toEqual(setKey("physical", "me05"));
});
