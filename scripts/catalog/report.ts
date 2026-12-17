import type { Asset } from "./images.ts";
import type { TcgdexCard } from "./schemas.ts";

const missingReason = (source: string): string => {
  if (source === "absent") {
    return "aucune URL TCGdex";
  }

  if (source === "hors ligne") {
    return "à réessayer en ligne";
  }

  return source;
};

export interface Summary {
  cached: number;
  downloaded: number;
  missing: number;
  overrides: number;
  total: number;
}

interface Report {
  missing: Record<string, string>;
  summary: Summary;
}

export const buildReport = (cards: TcgdexCard[], results: Asset[]): Report => {
  const missing = Object.fromEntries(
    cards.flatMap((card, index) => {
      const asset = results[index];

      if (!asset || asset.image) {
        return [];
      }

      return [[card.id, `${card.name} · ${missingReason(asset.source)}`]];
    }),
  );

  const summary: Summary = {
    cached: results.filter((asset) => asset.source === "cache").length,
    downloaded: results.filter((asset) => asset.image && asset.source.startsWith("https://"))
      .length,
    missing: Object.keys(missing).length,
    overrides: results.filter((asset) => asset.source === "local").length,
    total: cards.length,
  };

  return { missing, summary };
};
