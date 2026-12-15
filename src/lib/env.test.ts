import { describe, expect, it } from "vitest";

import { parseEnv } from "./env";

describe("parseEnv", () => {
  it("returns the validated variables", () => {
    const source = { VITE_APP_NAME: "App", VITE_TCGDEX_API_URL: "https://api.example.test/v2" };

    expect(parseEnv(source)).toEqual(source);
  });

  it("throws when a variable is missing", () => {
    expect(() => parseEnv({})).toThrow();
  });

  it("throws when the TCGdex URL is not a URL", () => {
    expect(() => parseEnv({ VITE_APP_NAME: "App", VITE_TCGDEX_API_URL: "tcgdex" })).toThrow();
  });
});
