// @vitest-environment node
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { preview } from "vite";
import { expect, it } from "vitest";

import { catalogPlugin } from "./catalogPlugin";

it("sert l’index et les fichiers du catalogue local, et rien d’autre", async ({
  onTestFinished,
}) => {
  const root = await mkdtemp(join(tmpdir(), "osmoz-catalog-"));

  const folder = join(root, "catalog.local/catalog/fr");

  onTestFinished(() => rm(root, { force: true, recursive: true }));

  await mkdir(join(folder, "images"), { recursive: true });
  await mkdir(join(root, "dist"));
  await writeFile(join(root, "dist/index.html"), "<!doctype html>");
  await writeFile(join(folder, "images/a.webp"), "image");

  await writeFile(
    join(folder, "sv03.5.json"),
    JSON.stringify({
      cards: [{ id: "sv03.5-001", image: null, name: "Bulbizarre", number: "001" }],
      id: "sv03.5",
      name: "151",
    }),
  );

  const server = await preview({
    configFile: false,
    logLevel: "silent",
    plugins: [catalogPlugin],
    preview: { port: 41730 },
    root,
  });

  onTestFinished(() => server.close());

  const base = server.resolvedUrls?.local[0] ?? "";

  const index = await fetch(`${base}catalog/fr/expansions.json`);
  const image = await fetch(`${base}catalog/fr/images/a.webp`);
  const missing = await fetch(`${base}catalog/fr/absent.json`);

  expect(await index.json()).toEqual([{ code: "MEW", id: "sv03.5", name: "151" }]);
  expect(image.headers.get("content-type")).toBe("image/webp");
  expect(await image.text()).toBe("image");
  expect(missing.status).toBe(404);
});
