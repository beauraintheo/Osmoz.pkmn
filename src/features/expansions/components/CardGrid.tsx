import { X } from "lucide-react";
import { type ReactElement, useRef, useState } from "react";

import type { Card } from "../schemas";
import { CardImage } from "./CardImage";

const priorityCount = 6;

interface CardGridProps {
  cards: Card[];
}

export const CardGrid = ({ cards }: CardGridProps): ReactElement => {
  const dialog = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState<Card | null>(null);

  const preview = (card: Card): void => {
    setSelected(card);
    dialog.current?.showModal();
  };

  return (
    <>
      <ul
        aria-label="Cartes de l’extension"
        className="grid grid-cols-3 gap-1.5 md:grid-cols-4 md:gap-3 lg:grid-cols-5 lg:gap-4 xl:grid-cols-6 xl:gap-5"
      >
        {cards.map((card, index) => (
          <li
            key={card.id}
            className="relative grid aspect-card place-items-center overflow-hidden rounded-card bg-card text-center text-card-foreground text-xs has-focus-visible:outline-2 has-focus-visible:outline-offset-1 has-focus-visible:outline-foreground md:text-sm"
          >
            <CardImage
              card={card}
              onPreview={(): void => preview(card)}
              priority={index < priorityCount}
            />
          </li>
        ))}
      </ul>

      <dialog
        ref={dialog}
        aria-label="Aperçu de la carte"
        className="card-preview m-auto h-dvh max-h-none w-full max-w-none bg-transparent p-0 text-card-foreground open:grid open:place-items-center"
      >
        <form className="absolute inset-0" method="dialog">
          <button
            aria-label="Fermer l’aperçu"
            className="group flex size-full cursor-zoom-out justify-end p-3 focus-visible:outline-none"
            type="submit"
          >
            <span className="grid size-11 cursor-pointer place-items-center rounded-full bg-card shadow-card group-focus-visible:ring-2 group-focus-visible:ring-foreground">
              <X aria-hidden="true" />
            </span>
          </button>
        </form>

        {selected && (
          <div className="relative grid aspect-card w-[min(90vw,calc(85dvh*245/337))] place-items-center overflow-hidden rounded-card bg-card shadow-card">
            <CardImage key={selected.id} card={selected} priority />
          </div>
        )}
      </dialog>
    </>
  );
};
