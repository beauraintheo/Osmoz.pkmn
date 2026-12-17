import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { expect, it } from "vitest";

import { listExpansions } from "./list";
import { saveJson } from "./storage";

it("omet les extensions non importées et les logos absents du disque", async ({
  onTestFinished,
}) => {
  const root = await mkdtemp(join(tmpdir(), "osmoz-"));

  onTestFinished(() => rm(root, { force: true, recursive: true }));

  const folder = join(root, "catalog/fr");

  await mkdir(join(folder, "images"), { recursive: true });

  const logo = `/catalog/fr/images/${"a".repeat(64)}.webp`;

  await saveJson(join(folder, "30th.json"), {
    cards: [{ id: "30th-R", image: null, name: "Mew", number: "R" }],
    id: "30th",
    logo,
    name: "30 ans",
  });

  expect(listExpansions(root)).toEqual([{ code: "30C", id: "30th", name: "30 ans" }]);

  await writeFile(join(root, logo), "logo");

  expect(listExpansions(root)[0]?.logo).toBe(logo);
});
