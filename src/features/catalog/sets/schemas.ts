import { z } from "zod";

import type { Catalog } from "../catalog";
import { requiredText, tcgdexCardBriefSchema } from "../catalog";

const count = z.number().int().nonnegative();

export const tcgdexSetSchema = z.object({
  cardCount: z.object({ official: count, total: count }),
  cards: z
    .array(tcgdexCardBriefSchema)
    .refine((cards) => new Set(cards.map((card) => card.id)).size === cards.length, {
      message: "Duplicate card id in set",
    }),
  id: requiredText,
  name: requiredText,
  serie: z.object({ id: requiredText }),
});

export type TcgdexSet = z.infer<typeof tcgdexSetSchema>;

export interface CardSetRef {
  catalog: Catalog;
  setId: string;
}

export const parseCardSet = (json: unknown, { catalog, setId }: CardSetRef): TcgdexSet =>
  tcgdexSetSchema
    .refine((set) => set.id === setId, { message: "Unexpected set id", path: ["id"] })
    .refine((set) => (set.serie.id === "tcgp") === (catalog === "pocket"), {
      message: "Unexpected catalog",
      path: ["serie", "id"],
    })
    .parse(json);
