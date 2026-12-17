import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { expect, it } from "vitest";

import { resolveImage } from "./images";

it("ignore les fichiers à plat et distingue symbole, logo et carte du même nom", async ({
  onTestFinished,
}) => {
  const root = await mkdtemp(join(tmpdir(), "osmoztcg-"));

  onTestFinished(() => rm(root, { force: true, recursive: true }));

  const folder = join(root, "catalog.local/overrides/30th");

  await mkdir(join(folder, "cards"), { recursive: true });
  await mkdir(join(root, "catalog.local/catalog/fr/images"), { recursive: true });

  const bytes = Buffer.from("ffd8ff01ffd9", "hex");

  await writeFile(join(folder, "../30th-logo.jpg"), bytes);
  await writeFile(join(folder, "symbol.jpg"), bytes);

  const item = { id: "symbol" };

  expect((await resolveImage(root, "30th", item, undefined, true, "symbol")).source).toBe("local");
  expect((await resolveImage(root, "30th", { id: "30th-logo" }, undefined, true)).image).toBeNull();
  expect((await resolveImage(root, "30th", item, undefined, true)).image).toBeNull();
  expect((await resolveImage(root, "30th", item, undefined, true, "logo")).image).toBeNull();
});
