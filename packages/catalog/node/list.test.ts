import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { expect, it, type TestContext } from "vitest";

import { catalogFile, isCatalogSource, listExpansions } from "./list";
import { registryPath, saveJson } from "./storage";

const createRoot = async (onTestFinished: TestContext["onTestFinished"]): Promise<string> => {
  const root = await mkdtemp(join(tmpdir(), "osmoztcg-"));

  onTestFinished(() => rm(root, { force: true, recursive: true }));

  await mkdir(join(root, "catalog.local/catalog/fr/images"), { recursive: true });

  return root;
};

it("omet les extensions non importées et les logos absents du disque", async ({
  onTestFinished,
}) => {
  const root = await createRoot(onTestFinished);

  const logo = `/catalog/fr/images/${"a".repeat(64)}.webp`;

  expect(listExpansions(root)).toEqual([]);

  await saveJson(join(root, "catalog.local/catalog/fr/sv03.5.json"), {
    cards: [{ id: "sv03.5-001", image: null, name: "Bulbizarre", number: "001" }],
    id: "sv03.5",
    logo,
    name: "151",
  });

  expect(listExpansions(root)).toEqual([{ code: "MEW", id: "sv03.5", name: "151" }]);

  await writeFile(join(root, "catalog.local", logo), "logo");

  expect(listExpansions(root)[0]?.logo).toBe(logo);
});

it("détecte les changements du registre et des fiches uniquement", () => {
  const folder = join("site", "catalog.local/catalog/fr");

  expect(isCatalogSource("site", registryPath())).toBe(true);
  expect(isCatalogSource("site", join(folder, "sv03.5.json"))).toBe(true);
  expect(isCatalogSource("site", join(folder, "images/logo.png"))).toBe(false);
  expect(isCatalogSource("site", join("site", "other.json"))).toBe(false);
});

it("ne sert que les fichiers présents dans le catalogue", async ({ onTestFinished }) => {
  const root = await createRoot(onTestFinished);

  await writeFile(join(root, "catalog.local/catalog/fr/images/a.webp"), "image");
  await writeFile(join(root, "catalog.local/secret.json"), "{}");

  expect(catalogFile(root, "/images/a.webp")).toBe(
    join(root, "catalog.local/catalog/fr/images/a.webp"),
  );
  expect(catalogFile(root, "/images/absent.webp")).toBeUndefined();
  expect(catalogFile(root, "/../../secret.json")).toBeUndefined();
  expect(catalogFile(root, "/images")).toBeUndefined();
});
