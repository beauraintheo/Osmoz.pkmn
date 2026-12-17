import type { ReactElement } from "react";

import type { Card } from "../schemas";
import { CardImage } from "./CardImage";

const priorityCount = 6;

interface CardGridProps {
  cards: Card[];
}

export const CardGrid = ({ cards }: CardGridProps): ReactElement => (
  <ul
    aria-label="Cartes de l’extension"
    className="grid grid-cols-3 gap-1.5 md:grid-cols-4 md:gap-3 lg:grid-cols-5 lg:gap-4 xl:grid-cols-6 xl:gap-5"
  >
    {cards.map((card, index) => (
      <li
        key={card.id}
        className="relative grid aspect-card place-items-center overflow-hidden rounded-card bg-card text-center text-card-foreground text-xs md:text-sm"
      >
        <CardImage card={card} priority={index < priorityCount} />
      </li>
    ))}
  </ul>
);
