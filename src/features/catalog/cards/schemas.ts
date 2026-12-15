import { z } from "zod";

import type { CardSummary } from "../catalog";
import { requiredText, tcgdexCardBriefSchema } from "../catalog";

const tcgdexVariantSchema = z.object({
  foil: requiredText.optional(),
  stamp: z.array(requiredText).optional(),
  type: requiredText,
  variantId: requiredText,
});

const tcgdexBoosterSchema = z.object({
  id: requiredText,
  name: requiredText,
});

export const tcgdexCardSchema = tcgdexCardBriefSchema.extend({
  boosters: z.array(tcgdexBoosterSchema).optional(),
  category: requiredText.optional(),
  illustrator: requiredText.optional(),
  rarity: requiredText.optional(),
  set: z.object({ id: requiredText, name: requiredText }),
  variants_detailed: z.array(tcgdexVariantSchema).optional(),
});

export type TcgdexCard = z.infer<typeof tcgdexCardSchema>;
export type TcgdexVariant = z.infer<typeof tcgdexVariantSchema>;

export interface CardVersion {
  cardId: string;
  finish: string;
  foil: string | null;
  key: string;
  stamps: string[];
  variantId: string;
}

export interface Booster {
  id: string;
  name: string;
}

export interface CardBase extends CardSummary {
  category: string | null;
  illustrator: string | null;
  rarity: string | null;
  setId: string;
}

export interface PhysicalCard extends CardBase {
  catalog: "physical";
  versions: CardVersion[] | null;
}

export interface PocketCard extends CardBase {
  boosters: Booster[] | null;
  catalog: "pocket";
}

export type Card = PhysicalCard | PocketCard;

export const parseCard = (json: unknown, setId: string, cardId: string): TcgdexCard =>
  tcgdexCardSchema
    .refine((card) => card.id === cardId, { message: "Unexpected card id", path: ["id"] })
    .refine((card) => card.set.id === setId, { message: "Unexpected set id", path: ["set", "id"] })
    .parse(json);
