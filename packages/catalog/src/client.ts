import {
  type CatalogExpansion,
  type CatalogExpansionListItem,
  catalogDir,
  identifierSchema,
  parseExpansion,
  parseExpansionList,
} from "./schemas.ts";

const read = async (id: string, signal?: AbortSignal): Promise<unknown> => {
  const response = await fetch(`/${catalogDir}/${identifierSchema.parse(id)}.json`, { signal });

  if (!response.ok || response.headers.get("content-type")?.includes("text/html")) {
    throw new Error("Catalogue local indisponible. Lancez pnpm catalog:sync puis réessayez.");
  }

  return response.json();
};

export const fetchExpansionList = async (
  signal?: AbortSignal,
): Promise<CatalogExpansionListItem[]> => parseExpansionList(await read("expansions", signal));

export const fetchExpansion = async (id: string, signal?: AbortSignal): Promise<CatalogExpansion> =>
  parseExpansion(await read(id, signal), id);
