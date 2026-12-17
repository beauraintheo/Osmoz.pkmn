import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { catalogDir } from "../src/schemas.ts";
import type { TcgdexCard } from "./schemas.ts";
import { catalogRoot, inBatches, workDir, writeAtomic } from "./storage.ts";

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

export const imageDigest = (bytes: Buffer): string =>
  createHash("sha256").update(bytes).digest("hex");

export interface Asset {
  image: string | null;
  source: string;
}

const storeImage = async (root: string, bytes: Buffer, source: string): Promise<Asset> => {
  const format = imageFormat(bytes);

  if (!format) {
    throw new Error(`Image invalide : ${source}`);
  }

  const image = `/${catalogDir}/images/${imageDigest(bytes)}.${format}`;
  const path = join(catalogRoot(root), image);

  if (!existsSync(path)) {
    await writeAtomic(path, bytes);
  }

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

  const buffer = await response.arrayBuffer().catch(() => null);

  const bytes = buffer && Buffer.from(buffer);

  if (!bytes || !imageFormat(bytes)) {
    return { image: null, source: "image invalide" };
  }

  return storeImage(root, bytes, url);
};

export const resolveImage = async (
  root: string,
  extensionId: string,
  item: Pick<TcgdexCard, "id" | "image">,
  previous: string | undefined,
  offline: boolean,
  kind: "card" | "logo" | "symbol" = "card",
): Promise<Asset> => {
  const file = kind === "card" ? join("cards", item.id) : kind;
  const override = ["webp", "jpg", "jpeg", "png"]
    .map((ext) => join(root, workDir, "overrides", extensionId, `${file}.${ext}`))
    .find((path) => existsSync(path));

  if (override) {
    return storeImage(root, await readFile(override), "local");
  }

  if (previous && existsSync(join(catalogRoot(root), previous))) {
    return { image: previous, source: "cache" };
  }

  if (!item.image) {
    return { image: null, source: "absent" };
  }

  if (offline) {
    return { image: null, source: "hors ligne" };
  }

  if (kind !== "card") {
    return downloadImage(root, item.id, item.image);
  }

  const high = await downloadImage(root, item.id, `${item.image}/high.webp`);

  if (
    high.source === "HTTP 404" ||
    high.source === "HTTP 410" ||
    high.source === "image invalide"
  ) {
    return downloadImage(root, item.id, `${item.image}/low.webp`);
  }

  return high;
};

export const resolveCards = async (
  root: string,
  extensionId: string,
  cards: TcgdexCard[],
  cache: ReadonlyMap<string, string | undefined>,
  offline: boolean,
): Promise<Asset[]> =>
  inBatches(cards, 4, (card) =>
    resolveImage(root, extensionId, card, cache.get(card.id), offline, "card"),
  );
