import { z } from "zod";

const catalogSchema = z.enum(["physical", "pocket"]);

export type Catalog = z.infer<typeof catalogSchema>;

export const requiredText = z.string().trim().min(1);

export const tcgdexCardBriefSchema = z.object({
  id: requiredText,
  image: z.url().optional(),
  localId: requiredText,
  name: requiredText,
});

export interface CardImage {
  high: string;
  low: string;
}

export interface CardSummary {
  id: string;
  image: CardImage | null;
  name: string;
  number: string;
}

export interface CardSet {
  availability: "available" | "unavailable";
  cards: CardSummary[];
  catalog: Catalog;
  id: string;
  name: string;
  officialCount: number;
  totalCount: number;
}

export const toCardSummary = (card: z.infer<typeof tcgdexCardBriefSchema>): CardSummary => ({
  id: card.id,
  image:
    card.image === undefined
      ? null
      : { high: `${card.image}/high.webp`, low: `${card.image}/low.webp` },
  name: card.name,
  number: card.localId,
});
