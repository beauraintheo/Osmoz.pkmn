import { z } from "zod";

const requiredText = z.string().trim().min(1);

const count = z.number().int().nonnegative();

export const tcgdexCardSchema = z.object({
  id: requiredText,
  image: z.url().optional(),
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
  id: requiredText,
  name: requiredText,
});

export type TcgdexSet = z.infer<typeof tcgdexSetSchema>;

export const parseTcgdexSet = (json: unknown, expansionId: string): TcgdexSet =>
  tcgdexSetSchema
    .refine((set) => set.id === expansionId, { message: "Unexpected set id", path: ["id"] })
    .parse(json);
