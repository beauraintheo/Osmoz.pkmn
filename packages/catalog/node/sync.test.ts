import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, expect, it, vi } from "vitest";

import { runSync } from "./cli";
import pokemon151 from "./fixtures/151.json";
import { getDefinition } from "./registry";
import { syncCatalog } from "./sync";

vi.mock(import("./storage"), async (importOriginal) => {
  const storage = await importOriginal();
  const { default: entries } = await import("./fixtures/registry.json");

  return {
    ...storage,
    readRegistry: () => entries,
  };
});

const anniversary = getDefinition("30th");

const image = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
  "base64",
);
const sets = anniversary.sources.map(({ count, id }) => ({
  cardCount: { total: count },
  cards: Array.from({ length: count }, (_, index) => {
    const localId = ["R", "G", "B"][index - 158] ?? String(index + 1).padStart(3, "0");

    return {
      id: `${id}-${localId}`,
      image: id === "30th" ? `https://assets.tcgdex.net/fr/me/${id}/${localId}` : undefined,
      localId,
      name: index >= 158 ? "Mew" : "Carte",
    };
  }),
  id,
  name: id,
}));

const stub = (): ReturnType<typeof vi.fn> => {
  const mock = vi.fn(async (url: string): Promise<Response> => {
    const set = [...sets, pokemon151].find((entry) => url.endsWith(`/sets/${entry.id}`));

    if (set) {
      return Response.json(set);
    }

    if (url.match(/\/[RGB]\/(high|low)\.webp$/)) {
      return new Response(null, { status: 404 });
    }

    return new Response(image);
  });

  vi.stubGlobal("fetch", mock);

  return mock;
};

afterEach(() => {
  vi.unstubAllGlobals();
});

it("importe 191 cartes, rapporte les absences et applique une correction sans réseau", async ({
  onTestFinished,
}) => {
  const root = await mkdtemp(join(tmpdir(), "osmoztcg-"));

  onTestFinished(() => rm(root, { force: true, recursive: true }));

  const mock = stub();

  const { expansion: result } = await syncCatalog(root, anniversary);

  expect(result.cards).toHaveLength(191);
  expect(result.cards.filter((card) => card.image)).toHaveLength(158);
  expect(result.cards[161]?.id).toBe("30th-c-001");
  expect(result.cards[158]?.number).toBe("R");

  const report = JSON.parse(await readFile(join(root, "catalog.local/30th.report.json"), "utf8"));

  expect(Object.keys(report.missing)).toHaveLength(33);
  expect(report.missing["30th-R"]).toBe("Mew · HTTP 404");
  expect(report.missing["30th-c-001"]).toContain("aucune URL");

  mock.mockClear();

  await writeFile(join(root, "catalog.local/overrides/30th/cards/30th-R.png"), image);

  const { expansion: corrected } = await syncCatalog(root, anniversary, true);

  expect(mock).not.toHaveBeenCalled();
  expect(corrected.cards[158]?.image).toMatch(/\.png$/);
  expect(corrected.cards.filter((card) => card.image)).toHaveLength(159);

  await syncCatalog(root, anniversary);

  expect(mock).toHaveBeenCalledTimes(6);
});

it("conserve le dernier catalogue quand la source régresse", async ({ onTestFinished }) => {
  const root = await mkdtemp(join(tmpdir(), "osmoztcg-"));

  onTestFinished(() => rm(root, { force: true, recursive: true }));
  stub();

  const { expansion: result } = await syncCatalog(root, anniversary);

  vi.stubGlobal(
    "fetch",
    vi.fn(async () => Response.json({ ...sets[0], cards: [] })),
  );

  await expect(syncCatalog(root, anniversary)).rejects.toThrow("Liste incomplète");
  expect(
    JSON.parse(await readFile(join(root, "catalog.local/catalog/fr/30th.json"), "utf8")),
  ).toEqual(result);
});

it("importe 151 séparément du 30ᵉ Anniversaire et respecte le cache de chaque extension", async ({
  onTestFinished,
}) => {
  const root = await mkdtemp(join(tmpdir(), "osmoztcg-"));

  onTestFinished(() => rm(root, { force: true, recursive: true }));

  const mock = stub();

  await runSync(root, ["30th", "--if-missing"]);

  const original = await readFile(join(root, "catalog.local/catalog/fr/30th.json"), "utf8");
  const report = await readFile(join(root, "catalog.local/30th.report.json"), "utf8");

  mock.mockClear();

  const result = (await runSync(root, ["sv03.5", "--if-missing"]))[0]?.expansion;

  expect(mock).toHaveBeenCalledWith("https://api.tcgdex.net/v2/fr/sets/sv03.5", expect.anything());
  expect(mock).toHaveBeenCalledTimes(208);
  expect(result?.cards.map((card) => card.id)).toEqual(pokemon151.cards.map((card) => card.id));
  expect(result?.cards[0]).toMatchObject({ name: "Bulbizarre", number: "001" });
  expect(result?.cards.at(-1)?.number).toBe("207");
  expect(
    JSON.parse(await readFile(join(root, "catalog.local/sv03.5.report.json"), "utf8")),
  ).toMatchObject({ missing: {}, summary: { total: 207 } });

  mock.mockClear();

  expect((await runSync(root, ["sv03.5", "--offline"]))[0]?.expansion).toEqual(result);
  expect(await runSync(root, ["--if-missing", "sv03.5"])).toEqual([]);
  expect(await runSync(root, ["30th", "--if-missing"])).toEqual([]);
  expect(mock).not.toHaveBeenCalled();
  expect(await readFile(join(root, "catalog.local/catalog/fr/30th.json"), "utf8")).toBe(original);
  expect(await readFile(join(root, "catalog.local/30th.report.json"), "utf8")).toBe(report);
});

it("prépare les fiches de 151 hors ligne puis récupère les images à la synchronisation", async ({
  onTestFinished,
}) => {
  const root = await mkdtemp(join(tmpdir(), "osmoztcg-"));

  onTestFinished(() => rm(root, { force: true, recursive: true }));

  await mkdir(join(root, "catalog.local"));
  await writeFile(join(root, "catalog.local/sv03.5.raw.json"), JSON.stringify([pokemon151]));

  const mock = stub();
  const initial = (await runSync(root, ["sv03.5", "--offline"]))[0]?.expansion;

  expect(mock).not.toHaveBeenCalled();
  expect(initial?.cards).toHaveLength(207);
  expect(initial?.cards.every((card) => card.image === null)).toBe(true);

  const downloaded = (await runSync(root, ["sv03.5"]))[0]?.expansion;

  expect(downloaded?.cards.filter((card) => card.image)).toHaveLength(207);
});

it("synchronise le registre entier puis ne retente que les illustrations manquantes", async ({
  onTestFinished,
}) => {
  const root = await mkdtemp(join(tmpdir(), "osmoztcg-"));

  onTestFinished(() => rm(root, { force: true, recursive: true }));

  const mock = stub();

  await runSync(root, ["30th"]);

  const added = await runSync(root, ["--if-missing"]);

  expect(added.map((result) => result.expansion.id)).toEqual(["sv03.5"]);
  expect(added[0]?.summary.downloaded).toBe(207);

  mock.mockClear();

  expect(await runSync(root, ["--if-missing"])).toEqual([]);

  const offline = await runSync(root, ["--offline"]);

  expect(mock).not.toHaveBeenCalled();
  expect(offline.map((result) => result.summary.cached)).toEqual([158, 207]);

  const updated = await runSync(root, []);

  expect(updated.map((result) => result.summary)).toEqual([
    { cached: 158, downloaded: 0, missing: 33, overrides: 0, total: 191 },
    { cached: 207, downloaded: 0, missing: 0, overrides: 0, total: 207 },
  ]);
  expect(mock).toHaveBeenCalledTimes(9);
  expect(await readdir(join(root, "catalog.local/catalog/fr/images"))).toHaveLength(1);
});

it("remplace puis retire une correction sans perdre l’image d’origine", async ({
  onTestFinished,
}) => {
  const root = await mkdtemp(join(tmpdir(), "osmoztcg-"));

  onTestFinished(() => rm(root, { force: true, recursive: true }));

  const mock = stub();

  const { expansion } = await syncCatalog(root, anniversary);

  const original = expansion.cards[0]?.image;
  const correction = join(root, "catalog.local/overrides/30th/cards/30th-001.jpg");
  const rawPath = join(root, "catalog.local/30th.raw.json");

  const raw = await readFile(rawPath, "utf8");

  mock.mockClear();

  await writeFile(correction, Buffer.from("ffd8ff01ffd9", "hex"));

  const first = await syncCatalog(root, anniversary, true);

  expect(first.summary.overrides).toBe(1);
  expect(first.expansion.cards[0]?.image).not.toBe(original);

  await writeFile(correction, Buffer.from("ffd8ff02ffd9", "hex"));

  const second = await syncCatalog(root, anniversary, true);

  expect(second.expansion.cards[0]?.image).not.toBe(first.expansion.cards[0]?.image);

  await rm(correction);

  const restored = await syncCatalog(root, anniversary, true);

  expect(restored.expansion.cards[0]?.image).toBe(original);
  expect(await readFile(rawPath, "utf8")).toEqual(raw);
  expect(mock).not.toHaveBeenCalled();
});

it("accepte une carte supplémentaire si le total concorde et que toutes les anciennes restent présentes", async ({
  onTestFinished,
}) => {
  const root = await mkdtemp(join(tmpdir(), "osmoztcg-"));

  onTestFinished(() => rm(root, { force: true, recursive: true }));
  stub();

  const definition = getDefinition("sv03.5");

  await syncCatalog(root, definition);

  const extra = { id: "sv03.5-208", localId: "208", name: "Carte ajoutée" };

  vi.stubGlobal(
    "fetch",
    vi.fn(async () =>
      Response.json({
        ...pokemon151,
        cardCount: { total: 208 },
        cards: [...pokemon151.cards, extra],
      }),
    ),
  );

  expect((await syncCatalog(root, definition)).summary.total).toBe(208);

  stub();

  await expect(syncCatalog(root, definition)).rejects.toThrow("disparaîtraient");
});

it("importe le logo et le symbole sans code puis les réutilise hors ligne", async ({
  onTestFinished,
}) => {
  const root = await mkdtemp(join(tmpdir(), "osmoztcg-"));

  onTestFinished(() => rm(root, { force: true, recursive: true }));

  const logo = "https://assets.tcgdex.net/fr/sv/sv03.5/logo";
  const symbol = "https://assets.tcgdex.net/univ/sv/sv03.5/symbol";
  const definition = { ...getDefinition("sv03.5"), code: undefined };
  const mock = stub();

  mock.mockResolvedValueOnce(Response.json({ ...pokemon151, logo, symbol }));

  const { expansion } = await syncCatalog(root, definition);

  expect(mock).toHaveBeenCalledWith(`${logo}.webp`, expect.anything());
  expect(mock).toHaveBeenCalledWith(`${symbol}.webp`, expect.anything());
  expect(expansion.logo).toMatch(/^\/catalog\/fr\/images\//);
  expect(expansion.symbol).toMatch(/^\/catalog\/fr\/images\//);

  mock.mockClear();

  const cached = await syncCatalog(root, definition, true);

  expect(mock).not.toHaveBeenCalled();
  expect(cached.expansion.logo).toBe(expansion.logo);
  expect(cached.expansion.symbol).toBe(expansion.symbol);
});

it("cherche le logo dans les sources suivantes et restaure le cache après correction", async ({
  onTestFinished,
}) => {
  const root = await mkdtemp(join(tmpdir(), "osmoztcg-"));

  onTestFinished(() => rm(root, { force: true, recursive: true }));

  const mock = stub();
  const logo = "https://assets.tcgdex.net/fr/me/30th-c/logo";

  mock
    .mockResolvedValueOnce(Response.json(sets[0]))
    .mockResolvedValueOnce(Response.json({ ...sets[1], logo }));

  const { expansion } = await syncCatalog(root, anniversary);

  expect(mock).toHaveBeenCalledWith(`${logo}.webp`, expect.anything());
  expect(expansion.logo).toMatch(/\.png$/);

  mock.mockClear();

  const file = join(root, "catalog.local/overrides/30th/logo.jpg");

  await writeFile(file, Buffer.from("ffd8ff01ffd9", "hex"));

  expect((await syncCatalog(root, anniversary, true)).expansion.logo).toMatch(/\.jpg$/);

  await rm(file);

  expect((await syncCatalog(root, anniversary, true)).expansion.logo).toBe(expansion.logo);
  expect(mock).not.toHaveBeenCalled();
});

it("associe les fiches détaillées par identifiant et les réutilise hors ligne", async ({
  onTestFinished,
}) => {
  const root = await mkdtemp(join(tmpdir(), "osmoztcg-"));

  onTestFinished(() => rm(root, { force: true, recursive: true }));

  const definition = { id: "demo", name: "Essai", sources: [{ count: 2, id: "demo" }] };
  const cards = ["001", "166"].map((localId) => ({
    id: `demo-${localId}`,
    image: `https://assets.tcgdex.net/fr/demo/${localId}`,
    localId,
    name: "Bulbizarre",
  }));
  const downloaded = [{ cardCount: { total: 2 }, cards, id: "demo", name: "Essai" }];
  const detail = {
    category: "Pokémon",
    id: "demo-166",
    rarity: "Illustration rare",
    stage: "De base",
    variants: { firstEdition: false, holo: true, normal: false, reverse: true, wPromo: false },
  };
  const mock = vi.fn(async (url: string): Promise<Response> => {
    if (url.endsWith("/cards/demo-166")) {
      return Response.json(detail);
    }

    return url.endsWith("/cards/demo-001")
      ? Response.json({ id: "demo-001" })
      : new Response(image);
  });

  vi.stubGlobal("fetch", mock);

  const result = await syncCatalog(root, definition, false, { details: true, downloaded });

  expect(
    result.expansion.cards.map(({ category, rarity, stage, variants }) => ({
      category,
      rarity,
      stage,
      variants,
    })),
  ).toEqual([
    { category: undefined, rarity: undefined, stage: undefined, variants: undefined },
    {
      category: "Pokémon",
      rarity: "Illustration rare",
      stage: "De base",
      variants: ["holo", "reverse"],
    },
  ]);

  mock.mockClear();

  const cached = await syncCatalog(root, definition, true);

  expect(cached.expansion.cards).toEqual(result.expansion.cards);
  expect(mock).not.toHaveBeenCalled();

  mock.mockImplementation(
    async (url: string): Promise<Response> =>
      url.endsWith("/cards/demo-166")
        ? Response.json({ id: "demo-166", stage: "De base" })
        : Response.json({ id: "demo-001" }),
  );

  const kept = await syncCatalog(root, definition, false, { details: true, downloaded });

  expect(kept.expansion.cards[1]).toMatchObject({ rarity: "Illustration rare" });

  mock.mockResolvedValueOnce(Response.json({ id: "demo-999", rarity: "Rare" }));

  await expect(
    syncCatalog(root, definition, false, { details: true, downloaded }),
  ).rejects.toThrow();
  expect((await syncCatalog(root, definition, true)).expansion.cards).toEqual(
    result.expansion.cards,
  );
});
