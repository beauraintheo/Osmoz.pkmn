import { act, renderHook } from "@testing-library/react";
import { expect, it } from "vitest";

import { useCardNavigation } from "./useCardNavigation";

it("propose uniquement les illustrations disponibles comme point d’entrée", () => {
  const cards = [null, "a.webp", "b.webp"].map((image, index) => ({
    id: String(index),
    image,
    name: "Carte",
    number: String(index),
  }));
  const { result } = renderHook(() => useCardNavigation(cards));

  expect(result.current.tabStop).toBe(1);

  act(() => result.current.markFailed(1));

  expect(result.current.tabStop).toBe(2);

  act(() => result.current.markFailed(2));

  expect(result.current.tabStop).toBeUndefined();
});

it("libère la sélection à la fermeture de l’aperçu", () => {
  const card = { id: "a", image: "a.webp", name: "Carte", number: "001" };
  const { result } = renderHook(() => useCardNavigation([card]));

  act(() => result.current.openPreview(0));

  expect(result.current.selected).toEqual(card);

  act(() => result.current.closePreview());

  expect(result.current.selected).toBeUndefined();
});
