import type { ReactElement } from "react";

import type { Card } from "../mappers";
import { CardImage } from "./CardImage";

const priorityCount = 6;

interface CardGridProps {
  cards: Card[];
}

export const CardGrid = ({ cards }: CardGridProps): ReactElement => (
  <ul
    aria-label="Cartes de l’extension"
    className="grid grid-cols-2 gap-3 sm:grid-cols-[repeat(auto-fill,minmax(10rem,1fr))] lg:gap-5"
  >
    {cards.map((card, index) => (
      <li
        key={card.id}
        className="relative grid aspect-card place-items-center overflow-hidden rounded-card bg-card p-3 text-center text-card-foreground text-sm shadow-card"
      >
        <CardImage card={card} priority={index < priorityCount} />
      </li>
    ))}
  </ul>
);
