import { z } from "zod";

const requiredText = z.string().trim().min(1);

const count = z.number().int().nonnegative();

export const tcgdexCardSchema = z.object({
  id: requiredText.regex(/^[a-zA-Z0-9._-]+$/),
  image: z.url({ hostname: /^assets\.tcgdex\.net$/, protocol: /^https$/ }).nullish(),
  localId: requiredText,
  name: requiredText,
});

export type TcgdexCard = z.infer<typeof tcgdexCardSchema>;

export const tcgdexSetSchema = z.object({
  cardCount: z.object({ total: count }),
  cards: z
    .array(tcgdexCardSchema)
    .refine((cards) => new Set(cards.map((card) => card.id)).size === cards.length, {
      message: "Duplicate card id in set",
    }),
  id: requiredText.regex(/^[a-zA-Z0-9._-]+$/),
  name: requiredText,
});

export type TcgdexSet = z.infer<typeof tcgdexSetSchema>;

export const parseTcgdexSet = (json: unknown, expansionId: string): TcgdexSet =>
  tcgdexSetSchema
    .refine((set) => set.id === expansionId, { message: "Unexpected set id", path: ["id"] })
    .parse(json);

const identifier = requiredText.regex(/^[a-zA-Z0-9][a-zA-Z0-9._-]*$/);
const definitionSchema = z.strictObject({
  id: identifier,
  name: requiredText,
  sources: z
    .array(z.strictObject({ count: count.positive(), id: identifier }))
    .min(1)
    .refine(
      (sources) => new Set(sources.map((source) => source.id)).size === sources.length,
      "Source en double",
    ),
});

export type ExpansionDefinition = z.infer<typeof definitionSchema>;

export const registrySchema = z
  .array(definitionSchema)
  .min(1)
  .refine(
    (definitions) =>
      new Set(definitions.map((entry) => entry.id.toLowerCase())).size === definitions.length,
    "Extension en double",
  );
