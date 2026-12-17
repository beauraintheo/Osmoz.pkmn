import { existsSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";

import { catalogDir } from "../src/schemas.ts";
import { resolveCards, resolveImage } from "./images.ts";
import { sourceOf } from "./registry.ts";
import { buildReport, type Summary } from "./report.ts";
import {
  type ExpansionDefinition,
  parseStoredExpansion,
  parseTcgdexSet,
  type StoredExpansion,
} from "./schemas.ts";
import { catalogRoot, manifestPath, readJson, saveJson, workDir } from "./storage.ts";
import { loadSource } from "./tcgdexClient.ts";

export interface SyncResult {
  expansion: StoredExpansion;
  summary: Summary;
}

export const syncCatalog = async (
  root: string,
  definition: ExpansionDefinition,
  offline = false,
  downloaded?: unknown[],
): Promise<SyncResult> => {
  const { id, name, sources } = definition;
  const work = join(root, workDir);
  const output = join(catalogRoot(root), catalogDir);
  const manifest = manifestPath(root, id);
  const rawPath = join(work, `${id}.raw.json`);

  if (offline && !existsSync(rawPath)) {
    throw new Error(`Aucun import local pour ${id}. Lancez pnpm catalog:sync ${id}.`);
  }

  const snapshot = offline
    ? await readJson(rawPath)
    : (downloaded ?? (await Promise.all(sources.map((source) => loadSource(source.id)))));

  const sets = sources.map((source, index) => {
    const raw = Array.isArray(snapshot) ? snapshot[index] : undefined;
    const set = parseTcgdexSet(raw, source.id);

    if (
      set.cards.length < source.count ||
      set.cards.some((card) => sourceOf(sources, card.id)?.id !== source.id)
    ) {
      throw new Error(`Liste inattendue pour ${source.id} : ${set.cards.length}/${source.count}`);
    }

    return set;
  });
  const cards = sets.flatMap((set) => set.cards);

  const ids = new Set(cards.map((card) => card.id));

  if (ids.size !== cards.length) {
    throw new Error("Identifiants de carte en double");
  }

  const previous = existsSync(manifest)
    ? parseStoredExpansion(await readJson(manifest), id)
    : undefined;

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
  await mkdir(join(work, "overrides", id, "cards"), { recursive: true });

  const resolveArtwork = async (
    kind: "logo" | "symbol",
    original?: string | null,
  ): Promise<{ image?: string; original?: string | null }> => {
    const source = sets.find((set) => set[kind])?.[kind];
    const cached = original === undefined ? previous?.[kind] : (original ?? undefined);

    const asset = await resolveImage(
      root,
      id,
      { id, image: source ? `${source}.webp` : undefined },
      cached,
      offline,
      kind,
    );

    return {
      image: asset.image ?? undefined,
      original: asset.source === "local" ? (cached ?? null) : undefined,
    };
  };

  const [results, logo, symbol] = await Promise.all([
    resolveCards(root, id, cards, cache, offline),
    resolveArtwork("logo", previous?.originalLogo),
    resolveArtwork("symbol", previous?.originalSymbol),
  ]);

  const expansion = parseStoredExpansion(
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
      logo: logo.image,
      name,
      originalLogo: logo.original,
      originalSymbol: symbol.original,
      symbol: symbol.image,
    },
    id,
  );

  const { missing, summary } = buildReport(cards, results);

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
