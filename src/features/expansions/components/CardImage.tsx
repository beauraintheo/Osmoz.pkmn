import { type ReactElement, useState } from "react";

import type { Card } from "../schemas";

interface CardImageProps {
  card: Card;
  onPreview?: () => void;
  priority: boolean;
}

export const CardImage = ({ card, onPreview, priority }: CardImageProps): ReactElement => {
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

  const image = (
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

  return onPreview ? (
    <button
      aria-haspopup="dialog"
      aria-label={`Agrandir ${label}`}
      className="absolute inset-0 cursor-zoom-in rounded-card focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-foreground"
      onClick={onPreview}
      type="button"
    >
      {image}
    </button>
  ) : (
    image
  );
};
