import { type ReactElement, useState } from "react";

import type { Card } from "../mappers";

interface CardImageProps {
  card: Card;
  priority: boolean;
}

export const CardImage = ({ card, priority }: CardImageProps): ReactElement => {
  const [failed, setFailed] = useState(false);
  const label = `${card.name} · ${card.number}`;

  if (card.image === null || failed) {
    return <span>{label}</span>;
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
      sizes="(min-width: 640px) 12rem, 50vw"
      src={card.image.low}
      srcSet={`${card.image.low} 245w, ${card.image.high} 600w`}
      width={245}
    />
  );
};
