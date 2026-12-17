import { mkdir, mkdtemp, readFile, rename, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { type CatalogExpansion, catalogDir, parseExpansion } from "../src/schemas.ts";
import { imageDigest } from "./images.ts";
import { listExpansions } from "./list.ts";
import { getDefinition, loadRegistry, sourceOf } from "./registry.ts";
import { catalogRoot, inBatches, manifestPath, readJson, saveJson } from "./storage.ts";

const checkSources = ({ id, cards }: CatalogExpansion): void => {
  const { sources } = getDefinition(id);
  const owners = cards.map((card) => {
    const source = sourceOf(sources, card.id);

    if (!source) {
      throw new Error(`Carte étrangère à l’extension ${id} : ${card.id}`);
    }

    return source.id;
  });

  const incomplete = sources.flatMap((source) => {
    const total = owners.filter((owner) => owner === source.id).length;

    return total < source.count ? [`${source.id} (${total}/${source.count})`] : [];
  });

  if (incomplete.length) {
    throw new Error(
      `Sources incomplètes : ${incomplete.join(", ")}. Relancez pnpm catalog:sync ${id}.`,
    );
  }
};

const copyImage = async (source: string, target: string, path: string): Promise<void> => {
  const bytes = await readFile(join(source, path)).catch((error: NodeJS.ErrnoException) => {
    if (error.code === "ENOENT") {
      throw new Error(`Image référencée introuvable : ${path}`, { cause: error });
    }

    throw error;
  });

  if (!path.includes(imageDigest(bytes))) {
    throw new Error(`Empreinte invalide pour ${path}`);
  }

  await writeFile(join(target, path), bytes);
};

const writeCatalog = async (root: string, staging: string): Promise<void> => {
  const source = catalogRoot(root);
  const items = listExpansions(root);
  const absent = loadRegistry().filter(({ id }) => !items.some((item) => item.id === id));

  if (absent.length) {
    throw new Error(
      `Extensions manquantes : ${absent.map(({ id }) => id).join(", ")}. Lancez pnpm catalog:sync.`,
    );
  }

  const directory = join(staging, catalogDir);

  await mkdir(join(directory, "images"), { recursive: true });

  const paths = await Promise.all(
    items.map(async ({ id }) => {
      const file = `${id}.json`;
      const expansion = parseExpansion(await readJson(manifestPath(root, id)), id);

      checkSources(expansion);

      const { cards } = expansion;

      await saveJson(join(directory, file), expansion);

      const images = cards.flatMap(({ image }) => (image ? [image] : []));

      return {
        files: [expansion.logo, expansion.symbol, ...images].filter((path): path is string =>
          Boolean(path),
        ),
        summary: {
          cartes: cards.length,
          extension: id,
          sansIllustration: cards.length - images.length,
        },
      };
    }),
  );

  const images = [...new Set(paths.flatMap(({ files }) => files))];

  await inBatches(images, 16, (path) => copyImage(source, staging, path));

  await saveJson(join(directory, "expansions.json"), items);

  if (import.meta.main && paths.length) {
    console.table(paths.map(({ summary }) => summary));
    console.log(`${images.length} fichiers image vérifiés.`);
  }
};

export const exportCatalog = async (root: string): Promise<void> => {
  const destination = join(root, "dist-catalog");

  const staging = await mkdtemp(join(root, "dist-catalog.tmp-"));

  try {
    await writeCatalog(root, staging);
    await rm(destination, { force: true, recursive: true });
    await rename(staging, destination);
  } finally {
    await rm(staging, { force: true, recursive: true });
  }
};

if (import.meta.main) {
  await exportCatalog(process.cwd());
}
