import { createHash, randomUUID } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { parseArgs } from "node:util";

import { type Expansion, parseExpansion } from "../../src/features/expansions/schemas.ts";
import definitions from "./expansions.json" with { type: "json" };
import {
  type ExpansionDefinition,
  parseTcgdexSet,
  registrySchema,
  type TcgdexCard,
} from "./schemas.ts";
import { fetchTcgdex, shouldRetryTcgdex } from "./tcgdexClient.ts";

const registry = registrySchema.parse(definitions);

export const getDefinition = (id: string): ExpansionDefinition => {
  const definition = registry.find((entry) => entry.id === id);

  if (!definition) {
    throw new Error(
      `Extension inconnue « ${id} ». Identifiants disponibles : ${registry.map((entry) => entry.id).join(", ")}.`,
    );
  }

  return definition;
};

const saveJson = async (path: string, data: unknown): Promise<void> => {
  const temporary = `${path}.${randomUUID()}.tmp`;
  await writeFile(temporary, `${JSON.stringify(data, null, 2)}\n`);
  await rename(temporary, path);
};

const readJson = async (path: string): Promise<unknown> => JSON.parse(await readFile(path, "utf8"));

const loadSource = async (id: string): Promise<unknown> => {
  const load = (): Promise<unknown> => fetchTcgdex(`/sets/${id}`, AbortSignal.timeout(30000));

  try {
    return await load();
  } catch (error) {
    if (error instanceof Error && shouldRetryTcgdex(0, error)) {
      return load();
    }

    throw error;
  }
};

const imageFormat = (data: Buffer): string | null => {
  if (
    data.toString("ascii", 0, 4) === "RIFF" &&
    data.toString("ascii", 8, 12) === "WEBP" &&
    data.length > 20 &&
    data.readUInt32LE(4) + 8 === data.length
  ) {
    return "webp";
  }

  if (
    data.subarray(0, 8).toString("hex") === "89504e470d0a1a0a" &&
    data.toString("ascii", data.length - 8, data.length - 4) === "IEND"
  ) {
    return "png";
  }

  if (
    data.subarray(0, 3).toString("hex") === "ffd8ff" &&
    data.subarray(-2).toString("hex") === "ffd9"
  ) {
    return "jpg";
  }

  return null;
};

interface Asset {
  image: string | null;
  source: string;
}

const storeImage = async (root: string, bytes: Buffer, source: string): Promise<Asset> => {
  const format = imageFormat(bytes);

  if (!format) {
    throw new Error(`Image invalide : ${source}`);
  }

  const digest = createHash("sha256").update(bytes).digest("hex");
  const image = `/catalog/fr/images/${digest}.${format}`;
  const path = join(root, "public", image);

  if (existsSync(path)) {
    return { image, source };
  }

  const temp = `${path}.${randomUUID()}.tmp`;
  await writeFile(temp, bytes);
  await rename(temp, path);

  return { image, source };
};

const downloadImage = async (root: string, id: string, url: string): Promise<Asset> => {
  const response = await fetch(url, {
    redirect: "error",
    signal: AbortSignal.timeout(20000),
  }).catch(() => null);

  if (!response) {
    return { image: null, source: "erreur réseau" };
  }

  if (response.status === 429 || response.status === 403) {
    throw new Error(`${id} : erreur HTTP ${response.status}`);
  }

  if (!response.ok) {
    return { image: null, source: `HTTP ${response.status}` };
  }

  const bytes = await response.arrayBuffer().catch(() => null);

  if (!bytes || !imageFormat(Buffer.from(bytes))) {
    return { image: null, source: "image invalide" };
  }

  return storeImage(root, Buffer.from(bytes), url);
};

const resolveImage = async (
  root: string,
  card: TcgdexCard,
  previous: string | undefined,
  offline: boolean,
): Promise<Asset> => {
  const override = ["webp", "jpg", "jpeg", "png"]
    .map((ext) => join(root, "catalog.local", "overrides", `${card.id}.${ext}`))
    .find((path) => existsSync(path));

  if (override) {
    return storeImage(root, await readFile(override), "local");
  }

  if (previous && existsSync(join(root, "public", previous))) {
    return { image: previous, source: "cache" };
  }

  if (!card.image) {
    return { image: null, source: "absent" };
  }

  if (offline) {
    return { image: null, source: "hors ligne" };
  }

  const high = await downloadImage(root, card.id, `${card.image}/high.webp`);

  if (
    high.source === "HTTP 404" ||
    high.source === "HTTP 410" ||
    high.source === "image invalide"
  ) {
    return downloadImage(root, card.id, `${card.image}/low.webp`);
  }

  return high;
};

const missingReason = (source: string): string => {
  if (source === "absent") {
    return "aucune URL TCGdex";
  }

  if (source === "hors ligne") {
    return "à réessayer en ligne";
  }

  return source;
};

interface Summary {
  cached: number;
  downloaded: number;
  missing: number;
  overrides: number;
  total: number;
}

interface SyncResult {
  expansion: Expansion;
  summary: Summary;
}

export const syncCatalog = async (
  root: string,
  definition: ExpansionDefinition,
  offline = false,
): Promise<SyncResult> => {
  const { id, name, sources } = definition;
  const work = join(root, "catalog.local");
  const output = join(root, "public/catalog/fr");
  const manifest = join(output, `${id}.json`);
  const rawPath = join(work, `${id}.raw.json`);

  if (offline && !existsSync(rawPath)) {
    throw new Error(`Aucun import local pour ${id}. Lancez pnpm catalog:sync ${id}.`);
  }

  const snapshot = offline
    ? await readJson(rawPath)
    : await Promise.all(sources.map((source) => loadSource(source.id)));

  const cards = sources.flatMap((source, index) => {
    const raw = Array.isArray(snapshot) ? snapshot[index] : undefined;
    const set = parseTcgdexSet(raw, source.id);

    if (
      set.cards.length < source.count ||
      set.cards.length !== set.cardCount.total ||
      set.cards.some((card) => !card.id.startsWith(`${source.id}-`))
    ) {
      throw new Error(`Liste inattendue pour ${source.id} : ${set.cards.length}/${source.count}`);
    }

    return set.cards;
  });

  const ids = new Set(cards.map((card) => card.id));

  if (ids.size !== cards.length) {
    throw new Error("Identifiants de carte en double");
  }

  const previous = existsSync(manifest) ? parseExpansion(await readJson(manifest), id) : undefined;

  if (previous?.cards.some((card) => !ids.has(card.id))) {
    throw new Error("Des cartes disparaîtraient du catalogue");
  }

  const cache = new Map(
    previous?.cards.map((card) => [
      card.id,
      (card.originalImage === undefined ? card.image : card.originalImage) ?? undefined,
    ]),
  );

  await mkdir(join(output, "images"), { recursive: true });
  await mkdir(join(work, "overrides"), { recursive: true });

  const batches = Array.from({ length: Math.ceil(cards.length / 4) }, (_, i) =>
    cards.slice(i * 4, i * 4 + 4),
  );

  const results = await batches.reduce(async (pending, batch): Promise<Asset[]> => {
    const done = await pending;
    const assets = await Promise.all(
      batch.map((card) => resolveImage(root, card, cache.get(card.id), offline)),
    );

    return done.concat(assets);
  }, Promise.resolve<Asset[]>([]));

  const expansion = parseExpansion(
    {
      cards: cards.map((card, index) => ({
        id: card.id,
        image: results[index]?.image ?? null,
        ...(results[index]?.source === "local"
          ? { originalImage: cache.get(card.id) ?? null }
          : {}),
        name: card.name,
        number: card.localId,
      })),
      id,
      name,
    },
    id,
  );

  const missing = Object.fromEntries(
    cards.flatMap((card, index) => {
      const asset = results[index];

      if (!asset || asset.image) {
        return [];
      }

      return [[card.id, `${card.name} · ${missingReason(asset.source)}`]];
    }),
  );

  const summary: Summary = {
    cached: results.filter((asset) => asset.source === "cache").length,
    downloaded: results.filter((asset) => asset.image && asset.source.startsWith("https://"))
      .length,
    missing: Object.keys(missing).length,
    overrides: results.filter((asset) => asset.source === "local").length,
    total: cards.length,
  };

  if (
    summary.missing === cards.length &&
    (!offline || previous?.cards.some((card) => card.image))
  ) {
    throw new Error("Aucune illustration disponible, import interrompu.");
  }

  if (!offline) {
    await saveJson(rawPath, snapshot);
  }

  await saveJson(manifest, expansion);
  await saveJson(join(work, `${id}.report.json`), { missing, summary });

  return { expansion, summary };
};

export const runSync = async (root: string, args: string[]): Promise<SyncResult[]> => {
  const { positionals, values } = parseArgs({
    allowPositionals: true,
    args,
    options: {
      "if-missing": { type: "boolean" },
      offline: { type: "boolean" },
    },
  });

  if (positionals.length > 1) {
    throw new Error("Indiquez une seule extension par commande.");
  }

  const [id] = positionals;
  const targets = (id === undefined ? registry : [getDefinition(id)]).filter(
    (definition) =>
      !values["if-missing"] ||
      !existsSync(join(root, "public/catalog/fr", `${definition.id}.json`)),
  );

  return targets.reduce(async (pending, definition): Promise<SyncResult[]> => {
    const completed = await pending;
    const result = await syncCatalog(root, definition, values.offline);

    return [...completed, result];
  }, Promise.resolve<SyncResult[]>([]));
};

const row = (name: string, summary: Summary): Record<string, string | number> => ({
  Cache: summary.cached,
  Cartes: summary.total,
  Corrections: summary.overrides,
  Extension: name,
  Manquantes: summary.missing,
  Téléchargées: summary.downloaded,
});

if (import.meta.main) {
  const results = await runSync(process.cwd(), process.argv.slice(2));

  if (results.length === 0) {
    console.log("Aucune nouvelle extension à importer.");
  } else {
    const total = results.reduce<Summary>(
      (sum, { summary }) => ({
        cached: sum.cached + summary.cached,
        downloaded: sum.downloaded + summary.downloaded,
        missing: sum.missing + summary.missing,
        overrides: sum.overrides + summary.overrides,
        total: sum.total + summary.total,
      }),
      { cached: 0, downloaded: 0, missing: 0, overrides: 0, total: 0 },
    );

    const rows = results.map(({ expansion, summary }) => row(expansion.name, summary));
    console.table(results.length > 1 ? [...rows, row("Total", total)] : rows, [
      "Extension",
      "Cartes",
      "Cache",
      "Téléchargées",
      "Corrections",
      "Manquantes",
    ]);

    const reports = results
      .filter(({ summary }) => summary.missing > 0)
      .map(({ expansion }) => `catalog.local/${expansion.id}.report.json`);

    if (reports.length) {
      console.log(`Images à compléter dans ${reports.join(", ")}`);
    }
  }
}
