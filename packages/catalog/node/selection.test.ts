import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, expect, it, vi } from "vitest";

import { addSets, listSets, normalize } from "./selection";
import { readJson, readRegistry, registryPath } from "./storage";

vi.mock(import("./storage"), async (original) => ({
  ...(await original()),
  readRegistry: vi.fn(),
  registryPath: vi.fn(),
}));

const delta = {
  abbreviation: { official: "DLR" },
  cardCount: { total: 1 },
  cards: [{ id: "me06-001", localId: "001", name: "Scarhino" }],
  id: "me06",
  name: "Règne Delta",
};
const group = { id: "30th", name: "Anniversaire", sources: [{ count: 30, id: "30th-c" }] };

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetAllMocks();
});

it("rapproche les sources groupées et accepte une recherche sans accents", async () => {
  vi.mocked(readRegistry).mockReturnValue([group]);
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => Response.json([delta, { ...delta, id: "30th-c", name: "Classique" }])),
  );

  expect(await listSets("/absent", "regne")).toMatchObject([{ id: "me06", statut: "disponible" }]);
  expect(await listSets("/absent", "30th-c")).toMatchObject([
    { registre: "30th", statut: "à importer" },
  ]);
});

it("importe seulement les nouvelles entrées et préserve le registre local", async ({
  onTestFinished,
}) => {
  const root = await mkdtemp(join(tmpdir(), "osmoztcg-"));

  const file = join(root, "registry.json");
  const folder = join(root, "catalog.local/overrides/me06/cards");
  const mock = vi.fn(async () => Response.json(delta));

  onTestFinished(() => rm(root, { force: true, recursive: true }));
  vi.mocked(readRegistry).mockReturnValue([group]);
  vi.mocked(registryPath).mockReturnValue(file);
  vi.stubGlobal("fetch", mock);

  await mkdir(folder, { recursive: true });
  await writeFile(join(folder, "me06-001.jpg"), Buffer.from("ffd8ff01ffd9", "hex"));
  await addSets(root, ["me06", "me06", "30th-c"]);

  expect(mock).toHaveBeenCalledTimes(1);
  expect(await readJson(file)).toEqual([
    { code: "DLR", id: "me06", name: "Règne Delta", sources: [{ count: 1, id: "me06" }] },
    group,
  ]);
  expect(await readJson(join(root, "catalog.local/catalog/fr/me06.json"))).toMatchObject({
    name: "Règne Delta",
  });
});

it("refuse les identifiants invalides et ne publie pas une sélection incomplète", async () => {
  vi.mocked(readRegistry).mockReturnValue([group]);

  const mock = vi.fn(async () => Response.json({ ...delta, cards: [] }));

  vi.stubGlobal("fetch", mock);

  await expect(addSets(".", ["../x"])).rejects.toThrow();
  expect(await addSets(".", ["30th-c"])).toEqual([]);
  expect(mock).not.toHaveBeenCalled();

  await expect(addSets(".", ["me06"])).rejects.toThrow("Liste incomplète");
  expect(registryPath).not.toHaveBeenCalled();
});

it("recherche sans tenir compte de la casse et des accents", () => {
  expect(normalize("RÈGNE Delta")).toBe("regne delta");
});
