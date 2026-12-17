import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

import { type ExpansionListItem, parseExpansion } from "../../src/features/expansions/schemas.ts";
import { registry } from "./registry.ts";
import { catalogDir } from "./storage.ts";

export const listExpansions = (publicDir: string): ExpansionListItem[] => {
  const available = (path?: string | null): string | undefined => {
    if (!path) {
      return undefined;
    }

    const stats = statSync(join(publicDir, path), { throwIfNoEntry: false });

    return stats?.isFile() && stats.size > 0 ? path : undefined;
  };

  return registry.flatMap(({ code, id }) => {
    const file = join(publicDir, catalogDir, `${id}.json`);

    if (!existsSync(file)) {
      return [];
    }

    const { logo, name, symbol } = parseExpansion(JSON.parse(readFileSync(file, "utf8")), id);

    return [
      { code, id, logo: available(logo), name, symbol: code ? undefined : available(symbol) },
    ];
  });
};
