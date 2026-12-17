import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { readFile, rename, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";

import { catalogDir } from "../src/schemas.ts";

export const registryPath = (): string => resolve(import.meta.dirname, "../registry.json");

export const readRegistry = (): unknown => JSON.parse(readFileSync(registryPath(), "utf8"));

export const workDir = "catalog.local";

export const catalogRoot = (root: string): string => join(root, workDir);

export const manifestPath = (root: string, id: string): string =>
  join(catalogRoot(root), catalogDir, `${id}.json`);

export const writeAtomic = async (path: string, data: string | Buffer): Promise<void> => {
  const temp = `${path}.${randomUUID()}.tmp`;

  await writeFile(temp, data);
  await rename(temp, path);
};

export const saveJson = (path: string, data: unknown): Promise<void> =>
  writeAtomic(path, `${JSON.stringify(data, null, 2)}\n`);

export const readJson = async (path: string): Promise<unknown> =>
  JSON.parse(await readFile(path, "utf8"));

export const inBatches = <T, R>(
  items: readonly T[],
  size: number,
  run: (item: T) => Promise<R>,
): Promise<R[]> =>
  Array.from({ length: Math.ceil(items.length / size) }, (_, index) =>
    items.slice(index * size, index * size + size),
  ).reduce(async (pending, batch): Promise<R[]> => {
    const done = await pending;
    const results = await Promise.all(batch.map(run));

    return [...done, ...results];
  }, Promise.resolve<R[]>([]));
