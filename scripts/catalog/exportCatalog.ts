import { mkdir, mkdtemp, readFile, rename, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { parseExpansion } from "../../src/features/expansions/schemas.ts";
import { imageDigest } from "./images.ts";
import { listExpansions } from "./list.ts";
import { registry } from "./registry.ts";
import { catalogDir, inBatches, readJson, saveJson } from "./storage.ts";

const copyImage = async (source: string, target: string, path: string): Promise<void> => {
  const bytes = await readFile(join(source, path));

  if (!path.includes(imageDigest(bytes))) {
    throw new Error(`Empreinte invalide pour ${path}`);
  }

  await writeFile(join(target, path), bytes);
};

export const exportCatalog = async (root: string): Promise<void> => {
  const source = join(root, "public");
  const destination = join(root, "dist-catalog");
  const items = listExpansions(source);
  const absent = registry.filter(({ id }) => !items.some((item) => item.id === id));

  if (absent.length) {
    throw new Error(
      `Extensions manquantes : ${absent.map(({ id }) => id).join(", ")}. Lancez pnpm catalog:sync.`,
    );
  }

  const staging = await mkdtemp(join(root, "dist-catalog.tmp-"));

  const directory = join(staging, catalogDir);

  try {
    await mkdir(join(directory, "images"), { recursive: true });

    const paths = await Promise.all(
      items.map(async ({ id }) => {
        const file = `${id}.json`;
        const expansion = parseExpansion(await readJson(join(source, catalogDir, file)), id);
        const cards = expansion.cards.map(({ id, image, name, number }) => ({
          id,
          image,
          name,
          number,
        }));

        await saveJson(join(directory, file), {
          cards,
          id,
          logo: expansion.logo,
          name: expansion.name,
          symbol: expansion.symbol,
        });

        return [expansion.logo, expansion.symbol, ...cards.map(({ image }) => image)].filter(
          (path): path is string => Boolean(path),
        );
      }),
    );

    const images = [...new Set(paths.flat())];

    await inBatches(images, 16, (path) => copyImage(source, staging, path));

    await saveJson(join(directory, "expansions.json"), items);
    await rm(destination, { force: true, recursive: true });
    await rename(staging, destination);
  } finally {
    await rm(staging, { force: true, recursive: true });
  }
};

if (import.meta.main) {
  await exportCatalog(process.cwd());
}
