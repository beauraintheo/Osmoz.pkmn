import { z } from "zod";

const text = z.string().trim().min(1);
const id = text.regex(/^[a-zA-Z0-9][a-zA-Z0-9._-]*$/);
const imagePath = z
  .string()
  .regex(/^\/catalog\/fr\/images\/[a-f0-9]{64}\.(webp|jpg|png)$/)
  .nullable();
const cardSchema = z.object({
  id,
  image: imagePath,
  name: text,
  number: text,
  originalImage: imagePath.optional(),
});
export type Card = z.infer<typeof cardSchema>;

const expansionSchema = z
  .object({
    cards: z.array(cardSchema).min(1),
    id,
    name: text,
  })
  .refine(
    ({ cards }) => new Set(cards.map((card) => card.id)).size === cards.length,
    "Duplicate card id",
  );
export type Expansion = z.infer<typeof expansionSchema>;

export const parseExpansion = (json: unknown, expectedId: string): Expansion =>
  expansionSchema.refine(({ id }) => id === expectedId, "Unexpected expansion id").parse(json);
