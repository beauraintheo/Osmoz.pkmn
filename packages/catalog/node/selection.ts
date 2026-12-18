import { existsSync } from "node:fs";
import { parseArgs } from "node:util";

import { identifierSchema } from "../src/schemas.ts";
import { loadRegistry } from "./registry.ts";
import {
  type ExpansionDefinition,
  parseTcgdexSet,
  registrySchema,
  tcgdexSetListSchema,
} from "./schemas.ts";
import { inBatches, manifestPath, registryPath, saveJson } from "./storage.ts";
import { syncCatalog } from "./sync.ts";
import { fetchTcgdex, loadSource } from "./tcgdexClient.ts";

export interface Listing {
  cartes: number;
  extension: string;
  id: string;
  registre: string;
  statut: "disponible" | "à importer" | "importée";
}

export const normalize = (value: string): string =>
  value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

const owner = (registry: ExpansionDefinition[], id: string): ExpansionDefinition | undefined =>
  registry.find((entry) => entry.id === id || entry.sources.some((source) => source.id === id));

export const listSets = async (root: string, search = ""): Promise<Listing[]> => {
  const registry = loadRegistry();
  const sets = tcgdexSetListSchema.parse(await fetchTcgdex("/sets", AbortSignal.timeout(30000)));
  const query = normalize(search);

  return sets
    .filter(({ id, name }) => normalize(`${id} ${name}`).includes(query))
    .map(({ cardCount, id, name }) => {
      const entry = owner(registry, id);
      const pending = entry ? "à importer" : "disponible";
      const imported = entry && existsSync(manifestPath(root, entry.id));

      return {
        cartes: cardCount.total,
        extension: name,
        id,
        registre: entry?.id ?? "",
        statut: imported ? "importée" : pending,
      };
    });
};

export const addSets = async (
  root: string,
  ids: string[],
  registerOnly = false,
): Promise<ExpansionDefinition[]> => {
  if (!ids.length) {
    throw new Error("Indiquez les identifiants TCGdex à ajouter. Voir pnpm catalog:list.");
  }

  const registry = loadRegistry();
  const selected = [...new Set(ids.map((id) => identifierSchema.parse(id)))].filter(
    (id) => !owner(registry, id),
  );

  if (!selected.length) {
    return [];
  }

  const sets = await inBatches(selected, 4, async (id) => {
    const raw = await loadSource(id);

    const set = parseTcgdexSet(raw, id);

    return {
      definition: {
        code: set.abbreviation?.official ?? undefined,
        id,
        name: set.name,
        sources: [{ count: set.cardCount.total, id }],
      },
      raw,
    };
  });

  const additions = sets.map(({ definition }) => definition);
  const next = registrySchema.parse([...additions, ...registry]);

  if (!registerOnly) {
    await inBatches(sets, 1, ({ definition, raw }) =>
      syncCatalog(root, definition, false, { downloaded: [raw] }),
    );
  }

  if (JSON.stringify(loadRegistry()) !== JSON.stringify(registry)) {
    throw new Error("Le registre a changé pendant l’import. Relancez la commande.");
  }

  await saveJson(registryPath(), next);

  return additions;
};

if (import.meta.main) {
  const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: {
      "register-only": { type: "boolean" },
    },
  });
  const [command, ...args] = positionals;

  if (command === "list") {
    const rows = await listSets(process.cwd(), args.join(" "));

    console.table(rows);
    console.log(`${rows.length} extension(s). Ajout : pnpm catalog:add <id> [autres identifiants]`);
  } else if (command === "add") {
    const additions = await addSets(process.cwd(), args, values["register-only"]);

    console.log(
      additions.length
        ? `Ajout : ${additions.map(({ name }) => name).join(", ")}`
        : "Ces extensions sont déjà configurées.",
    );
  } else {
    throw new Error("Utilisez pnpm catalog:list ou pnpm catalog:add.");
  }
}
