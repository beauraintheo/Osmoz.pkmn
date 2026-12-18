import type { CatalogCard, Variant } from "@osmoztcg/catalog/schemas";

export interface HoloAttributes {
  number: string;
  rarity: string;
  subtypes: string;
  supertype: string;
  trainerGallery: boolean;
}

const normalize = (value: string): string =>
  value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();

const commonRarities = new Set(["commune", "peu commune"]);

const supertypes: Readonly<Record<string, string>> = {
  dresseur: "trainer",
  energie: "energy",
  energy: "energy",
  pokemon: "pokémon",
  trainer: "trainer",
};

const trainerTypes: Readonly<Record<string, string>> = {
  objet: "item",
  outil: "pokémon tool",
  stade: "stadium",
};

const subtypeOf = (stage: string): string => {
  const level = /^(?:niveau|stage) ?(\d)$/.exec(stage)?.[1];

  if (level) {
    return `stage ${level}`;
  }

  return ["base", "basic", "de base"].includes(stage) ? "basic" : stage;
};

const finishOf = (rarity: string, variant: Variant | undefined): string => {
  if (!commonRarities.has(rarity)) {
    return "none";
  }

  if (variant === "reverse") {
    return "common reverse holo";
  }

  return variant === "holo" ? "rare holo" : "common";
};

export const holoAttributes = (card: CatalogCard, variant?: Variant): HoloAttributes => {
  const supertype = supertypes[normalize(card.category ?? "")] ?? "pokémon";
  const finish = finishOf(normalize(card.rarity ?? ""), variant);
  const subtypes = [card.stage, card.trainerType]
    .flatMap((value) => (value ? [normalize(value)] : []))
    .map((value) => trainerTypes[value] ?? subtypeOf(value));

  return {
    number: card.number.toLowerCase(),
    rarity: finish,
    subtypes: subtypes.join(" "),
    supertype,
    trainerGallery: /^(?:tg|gg)\d/i.test(card.number),
  };
};

const preference: readonly Variant[] = ["holo", "normal", "reverse"];

export const defaultVariant = (variants: readonly Variant[] = []): Variant | undefined =>
  preference.find((variant) => variants.includes(variant));
