import { expect, it } from "vitest";

import { buildReport } from "./report";

it("distingue les cartes sans URL des téléchargements à retenter", () => {
  const cards = ["R", "G"].map((localId) => ({ id: `30th-${localId}`, localId, name: "Mew" }));
  const report = buildReport(cards, [
    { image: null, source: "absent" },
    { image: null, source: "hors ligne" },
  ]);

  expect(report.missing).toEqual({
    "30th-G": "Mew · à réessayer en ligne",
    "30th-R": "Mew · aucune URL TCGdex",
  });
  expect(report.summary.missing).toBe(2);
});
