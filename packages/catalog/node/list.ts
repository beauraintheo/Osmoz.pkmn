import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve, sep } from "node:path";

import { type CatalogExpansionListItem, catalogDir, parseExpansion } from "../src/schemas.ts";
import { loadRegistry } from "./registry.ts";
import { catalogRoot, manifestPath, registryPath } from "./storage.ts";

const isFile = (path: string): boolean => {
  const stats = statSync(path, { throwIfNoEntry: false });

  return Boolean(stats?.isFile() && stats.size > 0);
};

export const isCatalogSource = (root: string, path: string): boolean =>
  path === registryPath() ||
  (dirname(path) === join(catalogRoot(root), catalogDir) && path.endsWith(".json"));

export const catalogFile = (root: string, path: string): string | undefined => {
  const base = join(catalogRoot(root), catalogDir);
  const file = resolve(base, `.${path}`);

  return file.startsWith(`${base}${sep}`) && isFile(file) ? file : undefined;
};

export const listExpansions = (root: string): CatalogExpansionListItem[] => {
  const available = (path?: string | null): string | undefined =>
    path && isFile(join(catalogRoot(root), path)) ? path : undefined;

  return loadRegistry().flatMap(({ code, id }) => {
    const file = manifestPath(root, id);

    if (!existsSync(file)) {
      return [];
    }

    const { logo, name, symbol } = parseExpansion(JSON.parse(readFileSync(file, "utf8")), id);

    return [{ code, id, logo: available(logo), name, symbol: available(symbol) }];
  });
};
