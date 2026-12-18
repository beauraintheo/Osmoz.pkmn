import { existsSync } from "node:fs";
import { parseArgs } from "node:util";

import { getDefinition, loadRegistry } from "./registry.ts";
import type { Summary } from "./report.ts";
import { inBatches, manifestPath, workDir } from "./storage.ts";
import { type SyncResult, syncCatalog } from "./sync.ts";

export const runSync = async (root: string, args: string[]): Promise<SyncResult[]> => {
  const { positionals, values } = parseArgs({
    allowPositionals: true,
    args,
    options: {
      details: { type: "boolean" },
      "if-missing": { type: "boolean" },
      offline: { type: "boolean" },
    },
  });

  if (positionals.length > 1) {
    throw new Error("Indiquez une seule extension par commande.");
  }

  if (values.details && (values.offline || values["if-missing"])) {
    throw new Error("--details exige une synchronisation en ligne complète.");
  }

  const [id] = positionals;
  const targets = (id === undefined ? loadRegistry() : [getDefinition(id)]).filter(
    (definition) => !values["if-missing"] || !existsSync(manifestPath(root, definition.id)),
  );

  return inBatches(targets, 1, (definition) =>
    syncCatalog(root, definition, values.offline, { details: values.details }),
  );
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

    const logos = results
      .filter(({ expansion }) => !expansion.logo)
      .map(({ expansion }) => `${workDir}/overrides/${expansion.id}/logo.webp`);

    if (logos.length) {
      console.warn(`Logos manquants · corrections possibles dans ${logos.join(", ")}`);
    }

    const reports = results
      .filter(({ summary }) => summary.missing > 0)
      .map(({ expansion }) => `${workDir}/${expansion.id}.report.json`);

    if (reports.length) {
      console.log(`Images à compléter dans ${reports.join(", ")}`);
    }
  }
}
