import type { CatalogCard } from "@osmoztcg/catalog/schemas";
import { type ReactElement, useId, useRef } from "react";

import { useInputMode } from "@/hooks/useInputMode";
import { cn } from "@/lib/utils";

import { useCardNavigation } from "../../useCardNavigation";
import { CardImage } from "../CardImage";
import { CardPreview } from "../CardPreview/CardPreview";

import styles from "./CardGrid.module.css";

const priorityCount = 6;

interface CardGridProps {
  cards: CatalogCard[];
}

export const CardGrid = ({ cards }: CardGridProps): ReactElement => {
  const dialog = useRef<HTMLDialogElement>(null);
  const help = useId();
  const input = useInputMode();
  const {
    closePreview,
    grid,
    markFailed,
    navigate,
    navigatePreview,
    openPreview,
    selected,
    setActive,
    tabStop,
  } = useCardNavigation(cards);

  return (
    <>
      <p className="sr-only" id={help}>
        Utilisez les flèches pour parcourir les cartes, Entrée pour agrandir et Tab pour quitter la
        grille.
      </p>

      <ul
        ref={grid}
        aria-label="Cartes de l’extension"
        className={cn(
          styles.grid,
          "grid grid-cols-3 gap-1.5 md:grid-cols-4 md:gap-3 lg:grid-cols-5 lg:gap-4 xl:grid-cols-6 xl:gap-5",
        )}
        data-input={input}
      >
        {cards.map((card, index) => (
          <li
            key={card.id}
            className="relative grid aspect-card place-items-center overflow-hidden rounded-card bg-card text-center text-card-foreground text-xs md:text-sm"
          >
            <CardImage
              buttonProps={{
                "aria-describedby": index === tabStop ? help : undefined,
                onFocus: (): void => setActive(index),
                onKeyDown: (event): void => navigate(event, index),
                tabIndex: index === tabStop ? 0 : -1,
              }}
              card={card}
              onFailure={(): void => markFailed(index)}
              onPreview={(): void => {
                openPreview(index);
                dialog.current?.showModal();
              }}
              priority={index < priorityCount}
            />
          </li>
        ))}
      </ul>

      <CardPreview
        ref={dialog}
        card={selected}
        onClose={closePreview}
        onNavigate={navigatePreview}
      />
    </>
  );
};
