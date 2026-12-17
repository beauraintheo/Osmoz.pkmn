import type { CatalogCard } from "@osmoztcg/catalog/schemas";
import { type KeyboardEvent, type RefObject, useRef, useState } from "react";

import { cardDestination } from "./cardNavigation";

interface CardNavigation {
  closePreview: () => void;
  grid: RefObject<HTMLUListElement | null>;
  markFailed: (index: number) => void;
  navigate: (event: KeyboardEvent<HTMLButtonElement>, index: number) => void;
  navigatePreview: (event: KeyboardEvent<HTMLButtonElement>) => void;
  openPreview: (index: number) => void;
  selected: CatalogCard | undefined;
  setActive: (index: number) => void;
  tabStop: number | undefined;
}

export const useCardNavigation = (cards: CatalogCard[]): CardNavigation => {
  const grid = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);
  const [failed, setFailed] = useState<string[]>([]);
  const [previewIndex, setPreviewIndex] = useState<number | null>(null);
  const available = cards.flatMap((card, index) =>
    card.image && !failed.includes(card.id) ? [index] : [],
  );
  const tabStop = available.find((index) => index >= active) ?? available.at(-1);
  const selected = previewIndex === null ? undefined : cards[previewIndex];

  const buttonAt = (index: number): HTMLButtonElement | null =>
    grid.current?.children[index]?.querySelector("button") ?? null;

  const focusCard = (index: number): void => {
    const button = buttonAt(index);

    if (!button || button === document.activeElement) {
      return;
    }

    button.focus({ preventScroll: true });
    button.scrollIntoView?.({
      behavior: "instant",
      block: "nearest",
      inline: "nearest",
    });
  };

  const navigate = (event: KeyboardEvent<HTMLButtonElement>, index: number): void => {
    const { altKey, ctrlKey, key, metaKey, shiftKey } = event;
    const edge = key === "Home" || key === "End";

    if (
      altKey ||
      metaKey ||
      shiftKey ||
      (ctrlKey && !edge) ||
      (!edge && !["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(key)) ||
      !grid.current
    ) {
      return;
    }

    event.preventDefault();

    const columns = getComputedStyle(grid.current).gridTemplateColumns.split(" ").length;
    const next = cardDestination(available, index, key, columns, ctrlKey);

    if (next !== undefined) {
      focusCard(next);
    }
  };

  const navigatePreview = (event: KeyboardEvent<HTMLButtonElement>): void => {
    const { altKey, ctrlKey, key, metaKey, shiftKey } = event;

    if (
      previewIndex === null ||
      altKey ||
      ctrlKey ||
      metaKey ||
      shiftKey ||
      (key !== "ArrowLeft" && key !== "ArrowRight")
    ) {
      return;
    }

    event.preventDefault();

    const next = cardDestination(available, previewIndex, key, 1);

    if (next !== undefined) {
      setPreviewIndex(next);
    }
  };

  const closePreview = (): void => {
    if (previewIndex !== null) {
      const target = buttonAt(previewIndex) ? previewIndex : tabStop;

      if (target !== undefined) {
        focusCard(target);
      }

      setPreviewIndex(null);
    }
  };

  const markFailed = (index: number): void => {
    const card = cards[index];

    if (!card) {
      return;
    }

    if (buttonAt(index) === document.activeElement) {
      const next = available.find((i) => i > index) ?? available.findLast((i) => i < index);

      if (next !== undefined) {
        focusCard(next);
      }
    }

    setFailed((previous) => [...previous, card.id]);
  };

  return {
    closePreview,
    grid,
    markFailed,
    navigate,
    navigatePreview,
    openPreview: setPreviewIndex,
    selected,
    setActive,
    tabStop,
  };
};
