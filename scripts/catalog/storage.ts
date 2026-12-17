import { randomUUID } from "node:crypto";
import { readFile, rename, writeFile } from "node:fs/promises";

export const catalogDir = "catalog/fr";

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
