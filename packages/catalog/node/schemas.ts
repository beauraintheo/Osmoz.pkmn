import { z } from "zod";

import {
  type CardDetails,
  cardDetailsSchema,
  cardSchema,
  expansionObjectSchema,
  hasUniqueCards,
  identifierSchema,
  imagePathSchema,
  isUniqueBy,
  text as requiredText,
  variantSchema,
} from "../src/schemas.ts";

const count = z.number().int().nonnegative();

const assetUrl = z.url({ hostname: /^assets\.tcgdex\.net$/, protocol: /^https$/ }).nullish();

export const tcgdexCardSchema = z.object({
  id: requiredText.regex(/^[a-zA-Z0-9._-]+$/),
  image: assetUrl,
  localId: requiredText,
  name: requiredText,
});

export type TcgdexCard = z.infer<typeof tcgdexCardSchema>;

export const parseTcgdexCardDetail = (json: unknown, id: string): CardDetails =>
  z
    .object({
      category: requiredText.nullish(),
      id: z.literal(id),
      rarity: requiredText.nullish(),
      stage: requiredText.nullish(),
      trainerType: requiredText.nullish(),
      variants: z
        .object({
          holo: z.boolean().nullish(),
          normal: z.boolean().nullish(),
          reverse: z.boolean().nullish(),
        })
        .nullish(),
    })
    .transform(
      ({ category, rarity, stage, trainerType, variants }): CardDetails =>
        cardDetailsSchema.parse({
          category: category ?? undefined,
          rarity: rarity ?? undefined,
          stage: stage ?? undefined,
          trainerType: trainerType ?? undefined,
          variants: variants
            ? variantSchema.options.filter((name) => variants[name] === true)
            : undefined,
        }),
    )
    .parse(json);

export const tcgdexSetListSchema = z.array(
  z.object({
    cardCount: z.object({ total: count }),
    id: requiredText,
    name: requiredText,
  }),
);

export const tcgdexSetSchema = z
  .object({
    abbreviation: z.object({ official: requiredText.nullish() }).nullish(),
    cardCount: z.object({ total: count }),
    cards: z.array(tcgdexCardSchema).refine((cards) => isUniqueBy(cards, (card) => card.id), {
      message: "Duplicate card id in set",
    }),
    id: requiredText.regex(/^[a-zA-Z0-9._-]+$/),
    logo: assetUrl,
    name: requiredText,
    symbol: assetUrl,
  })
  .refine((set) => set.cards.length === set.cardCount.total, "Liste incomplète");

export type TcgdexSet = z.infer<typeof tcgdexSetSchema>;

const storedCardSchema = cardSchema.extend({ originalImage: imagePathSchema.optional() });

const storedExpansionSchema = expansionObjectSchema
  .extend({
    cards: z.array(storedCardSchema).min(1),
    originalLogo: imagePathSchema.optional(),
    originalSymbol: imagePathSchema.optional(),
  })
  .refine(hasUniqueCards, "Duplicate card id");

export type StoredExpansion = z.infer<typeof storedExpansionSchema>;

export const parseStoredExpansion = (json: unknown, expectedId: string): StoredExpansion =>
  storedExpansionSchema
    .refine(({ id }) => id === expectedId, "Unexpected expansion id")
    .parse(json);

export const parseTcgdexSet = (json: unknown, expansionId: string): TcgdexSet =>
  tcgdexSetSchema
    .refine((set) => set.id === expansionId, {
      message: "Unexpected set id",
      path: ["id"],
    })
    .parse(json);

export const expansionDefinitionSchema = z.strictObject({
  code: requiredText.optional(),
  id: identifierSchema.refine((id) => id.toLowerCase() !== "expansions", "Identifiant réservé"),
  name: requiredText,
  sources: z
    .array(z.strictObject({ count: count.positive(), id: identifierSchema }))
    .min(1)
    .refine((sources) => isUniqueBy(sources, (source) => source.id), "Source en double"),
});

export type ExpansionDefinition = z.infer<typeof expansionDefinitionSchema>;

export const registrySchema = z
  .array(expansionDefinitionSchema)
  .refine(
    (definitions) => isUniqueBy(definitions, (entry) => entry.id.toLowerCase()),
    "Extension en double",
  );
