import { describe, expect, it } from "vitest";

import { parseEnv } from "./env";

describe("parseEnv", () => {
  it("returns the validated variables", () => {
    const source = { VITE_APP_NAME: "App" };

    expect(parseEnv(source)).toEqual(source);
  });

  it("accepts a site origin without a trailing slash", () => {
    const source = { VITE_APP_NAME: "App", VITE_SITE_URL: "https://example.org" };

    expect(parseEnv(source)).toEqual(source);
    expect(() => parseEnv({ ...source, VITE_SITE_URL: "https://example.org/" })).toThrow();
  });

  it("throws when a variable is missing", () => {
    expect(() => parseEnv({})).toThrow();
  });

  it("rejects an empty app name", () => {
    expect(() => parseEnv({ VITE_APP_NAME: "" })).toThrow();
  });
});
