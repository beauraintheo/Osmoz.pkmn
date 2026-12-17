import type { CatalogCard } from "@osmoztcg/catalog/schemas";
import { type ComponentProps, type ReactElement, useState } from "react";

interface CardImageProps {
  buttonProps?: Pick<
    ComponentProps<"button">,
    "aria-describedby" | "onFocus" | "onKeyDown" | "tabIndex"
  >;
  card: CatalogCard;
  onFailure?: () => void;
  onPreview?: () => void;
  priority: boolean;
}

export const CardImage = ({
  buttonProps,
  card,
  onFailure,
  onPreview,
  priority,
}: CardImageProps): ReactElement => {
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
      onError={(): void => {
        setFailed(true);
        onFailure?.();
      }}
      src={card.image}
      width={245}
    />
  );

  return onPreview ? (
    <button
      {...buttonProps}
      aria-haspopup="dialog"
      aria-label={`Agrandir ${label}`}
      className="absolute inset-0 scroll-my-4 cursor-pointer rounded-card md:scroll-my-6"
      onClick={onPreview}
      type="button"
    >
      {image}
    </button>
  ) : (
    image
  );
};
