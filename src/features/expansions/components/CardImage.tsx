import { type ReactElement, useState } from "react";

import type { Card } from "../schemas";

interface CardImageProps {
  card: Card;
  priority: boolean;
}

export const CardImage = ({ card, priority }: CardImageProps): ReactElement => {
  const [failed, setFailed] = useState(false);
  const label = `${card.name} · ${card.number}`;

  if (card.image === null || failed) {
    return (
      <span className="wrap-anywhere p-1">
        {card.name}
        <span className="sr-only"> · {card.number}</span>
      </span>
    );
  }

  return (
    <img
      alt={label}
      className="absolute inset-0 size-full bg-card object-cover"
      decoding="async"
      fetchPriority={priority ? "high" : "auto"}
      height={337}
      loading={priority ? "eager" : "lazy"}
      onError={(): void => setFailed(true)}
      src={card.image}
      width={245}
    />
  );
};
