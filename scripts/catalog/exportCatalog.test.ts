import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { expect, it } from "vitest";

import definitions from "./expansions.json";
import { exportCatalog } from "./exportCatalog";
import { readJson, saveJson } from "./storage";

it("refuse un catalogue incomplet et ne publie que les fichiers référencés", async ({
  onTestFinished,
}) => {
  const root = await mkdtemp(join(tmpdir(), "osmoz-"));

  onTestFinished(() => rm(root, { force: true, recursive: true }));

  await expect(exportCatalog(root)).rejects.toThrow("Extensions manquantes");

  const source = join(root, "public/catalog/fr");
  const destination = join(root, "dist-catalog/catalog/fr");

  await mkdir(join(source, "images"), { recursive: true });

  const file = `${createHash("sha256").update("image").digest("hex")}.png`;
  const image = `/catalog/fr/images/${file}`;

  await writeFile(join(source, "images", "obsolete.png"), "ancien");
  await writeFile(join(source, "images", file), "image");

  await Promise.all(
    definitions.map(({ id, name }) =>
      saveJson(join(source, `${id}.json`), {
        cards: [{ id: `${id}-001`, image, name: "Carte", number: "001" }],
        id,
        logo: image,
        name,
      }),
    ),
  );

  await exportCatalog(root);

  expect(await readdir(join(destination, "images"))).toEqual([file]);
  expect(await readJson(join(destination, "expansions.json"))).toHaveLength(definitions.length);

  await writeFile(join(source, "images", file), "invalide");

  await expect(exportCatalog(root)).rejects.toThrow("Empreinte invalide");
  expect(await readdir(join(destination, "images"))).toEqual([file]);
});
