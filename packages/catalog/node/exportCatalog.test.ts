import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { expect, it, vi } from "vitest";

import { parseExpansion } from "../src/schemas";
import { exportCatalog } from "./exportCatalog";
import definitions from "./fixtures/registry.json";
import { readJson, saveJson } from "./storage";

vi.mock(import("./storage"), async (importOriginal) => {
  const storage = await importOriginal();

  return { ...storage, readRegistry: () => definitions };
});

it("refuse un catalogue incomplet et ne publie que les fichiers référencés", async ({
  onTestFinished,
}) => {
  const root = await mkdtemp(join(tmpdir(), "osmoztcg-"));

  onTestFinished(() => rm(root, { force: true, recursive: true }));

  await expect(exportCatalog(root)).rejects.toThrow("Extensions manquantes");

  const source = join(root, "catalog.local/catalog/fr");
  const destination = join(root, "dist-catalog/catalog/fr");

  await mkdir(join(source, "images"), { recursive: true });

  const file = `${createHash("sha256").update("image").digest("hex")}.png`;
  const image = `/catalog/fr/images/${file}`;

  await writeFile(join(source, "images", "obsolete.png"), "ancien");
  await writeFile(join(source, "images", file), "image");

  await Promise.all(
    definitions.map(({ id, name, sources }) =>
      saveJson(join(source, `${id}.json`), {
        cards: sources.flatMap((source) =>
          Array.from({ length: source.count }, (_, index) => ({
            id: `${source.id}-${index}`,
            image: index === 0 ? image : null,
            name: "Carte",
            ...(index === 1 ? { originalImage: image } : {}),
            number: String(index),
          })),
        ),
        id,
        logo: image,
        name,
        originalLogo: null,
      }),
    ),
  );

  await exportCatalog(root);

  expect(await readdir(join(destination, "images"))).toEqual([file]);
  expect(await readJson(join(destination, "expansions.json"))).toHaveLength(definitions.length);

  const published = JSON.stringify(await readJson(join(destination, "30th.json")));

  expect(published).not.toContain("original");

  await rm(join(source, "images", file));

  await expect(exportCatalog(root)).rejects.toThrow("Image référencée introuvable");

  await writeFile(join(source, "images", file), "invalide");

  await expect(exportCatalog(root)).rejects.toThrow("Empreinte invalide");
  expect(await readdir(join(destination, "images"))).toEqual([file]);

  const manifest = join(source, "30th.json");
  const expansion = parseExpansion(await readJson(manifest), "30th");
  const cards = expansion.cards.map((card) =>
    card.id === "30th-c-0" ? { ...card, id: "30th-extra" } : card,
  );

  await saveJson(manifest, { ...expansion, cards });

  await expect(exportCatalog(root)).rejects.toThrow("30th-c (29/30)");
});
