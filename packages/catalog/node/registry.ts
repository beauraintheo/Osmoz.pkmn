import { type ExpansionDefinition, registrySchema } from "./schemas.ts";
import { readRegistry } from "./storage.ts";

export const loadRegistry = (): ExpansionDefinition[] =>
  registrySchema.min(1).parse(readRegistry());

export const getDefinition = (id: string): ExpansionDefinition => {
  const registry = loadRegistry();
  const definition = registry.find((entry) => entry.id === id);

  if (!definition) {
    throw new Error(
      `Extension inconnue « ${id} ». Identifiants disponibles : ${registry.map((entry) => entry.id).join(", ")}.`,
    );
  }

  return definition;
};

// « 30th-c-001 » doit compter pour « 30th-c », même si « 30th » existe aussi.
export const sourceOf = (
  sources: ExpansionDefinition["sources"],
  cardId: string,
): ExpansionDefinition["sources"][number] | undefined =>
  sources
    .toSorted((a, b) => b.id.length - a.id.length)
    .find((source) => cardId.startsWith(`${source.id}-`));
