import definitions from "./expansions.json" with { type: "json" };
import { type ExpansionDefinition, registrySchema } from "./schemas.ts";

export const registry = registrySchema.parse(definitions);

export const getDefinition = (id: string): ExpansionDefinition => {
  const definition = registry.find((entry) => entry.id === id);

  if (!definition) {
    throw new Error(
      `Extension inconnue « ${id} ». Identifiants disponibles : ${registry.map((entry) => entry.id).join(", ")}.`,
    );
  }

  return definition;
};
