import { mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { expect, it } from "vitest";

import { inBatches, manifestPath, readJson, saveJson } from "./storage";

it("remplace un manifeste sans laisser de fichier temporaire", async ({ onTestFinished }) => {
  const dir = await mkdtemp(join(tmpdir(), "osmoztcg-"));

  onTestFinished(() => rm(dir, { force: true, recursive: true }));

  const file = join(dir, "30th.json");

  await saveJson(file, { id: "30th" });
  await saveJson(file, { id: "30th", logo: "logo.png" });

  expect(await readJson(file)).toEqual({ id: "30th", logo: "logo.png" });
  expect(await readdir(dir)).toEqual(["30th.json"]);
});

it("traite les éléments par lots en conservant leur ordre", async () => {
  const running: number[] = [];
  const peaks: number[] = [];

  const results = await inBatches([1, 2, 3, 4, 5], 2, async (value) => {
    running.push(value);
    peaks.push(running.length);

    await Promise.resolve();

    running.splice(running.indexOf(value), 1);

    return value * 10;
  });

  expect(results).toEqual([10, 20, 30, 40, 50]);
  expect(Math.max(...peaks)).toBe(2);
});

it("situe le manifeste d’une extension dans le catalogue local", () => {
  expect(manifestPath("/site", "sv03.5")).toBe("/site/catalog.local/catalog/fr/sv03.5.json");
});
