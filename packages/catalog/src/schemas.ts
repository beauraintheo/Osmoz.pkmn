import { z } from "zod";

export const catalogDir = "catalog/fr";

export const text = z.string().trim().min(1);

export const isUniqueBy = <T>(items: readonly T[], key: (item: T) => string): boolean =>
  new Set(items.map(key)).size === items.length;

export const identifierSchema = text.regex(/^[a-zA-Z0-9][a-zA-Z0-9._-]*$/);

export const imagePathSchema = z
  .string()
  .regex(new RegExp(`^/${catalogDir}/images/[a-f0-9]{64}\\.(webp|jpg|png)$`))
  .nullable();
const artworkPath = imagePathSchema.unwrap().optional();

export const variantSchema = z.enum(["normal", "holo", "reverse"]);

export const cardDetailsSchema = z.object({
  category: text.optional(),
  rarity: text.optional(),
  stage: text.optional(),
  trainerType: text.optional(),
  variants: z.array(variantSchema).optional(),
});

export const cardSchema = z.object({
  ...cardDetailsSchema.shape,
  id: identifierSchema,
  image: imagePathSchema,
  name: text,
  number: text,
});

export const expansionObjectSchema = z.object({
  cards: z.array(cardSchema).min(1),
  id: identifierSchema,
  logo: artworkPath,
  name: text,
  symbol: artworkPath,
});

export const hasUniqueCards = ({ cards }: { cards: readonly { id: string }[] }): boolean =>
  isUniqueBy(cards, (card) => card.id);

const expansionSchema = expansionObjectSchema.refine(hasUniqueCards, "Duplicate card id");

export const expansionListItemSchema = z.object({
  code: text.optional(),
  id: identifierSchema,
  logo: artworkPath,
  name: text,
  symbol: artworkPath,
});
const expansionListSchema = z.array(expansionListItemSchema);

export type CatalogExpansion = z.infer<typeof expansionSchema>;
export type CatalogCard = z.infer<typeof cardSchema>;
export type CardDetails = z.infer<typeof cardDetailsSchema>;
export type Variant = z.infer<typeof variantSchema>;
export type CatalogExpansionListItem = z.infer<typeof expansionListItemSchema>;

export const parseExpansion = (json: unknown, expectedId: string): CatalogExpansion =>
  expansionSchema.refine(({ id }) => id === expectedId, "Unexpected expansion id").parse(json);

export const parseExpansionList = (json: unknown): CatalogExpansionListItem[] =>
  expansionListSchema.parse(json);
