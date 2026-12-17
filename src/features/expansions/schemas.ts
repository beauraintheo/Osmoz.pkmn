import { z } from "zod";

const text = z.string().trim().min(1);
export const identifier = text.regex(/^[a-zA-Z0-9][a-zA-Z0-9._-]*$/);
const imagePath = z
  .string()
  .regex(/^\/catalog\/fr\/images\/[a-f0-9]{64}\.(webp|jpg|png)$/)
  .nullable();
const artworkPath = imagePath.unwrap().optional();
const cardSchema = z.object({
  id: identifier,
  image: imagePath,
  name: text,
  number: text,
  originalImage: imagePath.optional(),
});

export type Card = z.infer<typeof cardSchema>;

const expansionSchema = z
  .object({
    cards: z.array(cardSchema).min(1),
    id: identifier,
    logo: artworkPath,
    name: text,
    originalLogo: imagePath.optional(),
    originalSymbol: imagePath.optional(),
    symbol: artworkPath,
  })
  .refine(
    ({ cards }) => new Set(cards.map((card) => card.id)).size === cards.length,
    "Duplicate card id",
  );

export type Expansion = z.infer<typeof expansionSchema>;

export const parseExpansion = (json: unknown, expectedId: string): Expansion =>
  expansionSchema.refine(({ id }) => id === expectedId, "Unexpected expansion id").parse(json);

export const expansionListSchema = z.array(
  z.object({
    code: text.optional(),
    id: identifier,
    logo: artworkPath,
    name: text,
    symbol: artworkPath,
  }),
);

export type ExpansionListItem = z.infer<typeof expansionListSchema>[number];
