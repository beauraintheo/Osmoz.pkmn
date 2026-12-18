import type { CatalogCard, Variant } from "@osmoztcg/catalog/schemas";
import { X } from "lucide-react";
import {
  type KeyboardEventHandler,
  lazy,
  type ReactElement,
  type Ref,
  Suspense,
  useState,
} from "react";

import { cn } from "@/lib/utils";

import { defaultVariant } from "../../holoEffect";
import { CardImage } from "../CardImage";

import styles from "./CardPreview.module.css";

const HoloCard = lazy(async () => ({ default: (await import("../HoloCard/HoloCard")).HoloCard }));

interface CardPreviewProps {
  card: CatalogCard | undefined;
  onClose: () => void;
  onNavigate: KeyboardEventHandler<HTMLButtonElement>;
  ref: Ref<HTMLDialogElement>;
}

export const CardPreview = ({ card, onClose, onNavigate, ref }: CardPreviewProps): ReactElement => (
  <dialog
    ref={ref}
    aria-label="Aperçu de la carte"
    className={cn(
      styles.preview,
      "m-auto h-dvh max-h-none w-full max-w-none bg-transparent p-0 text-card-foreground open:grid open:place-items-center",
    )}
    onClose={onClose}
  >
    <form className="absolute inset-0" method="dialog">
      <button
        aria-label="Fermer l’aperçu"
        className="group flex size-full cursor-zoom-out justify-end p-3 focus-visible:outline-none"
        onKeyDown={onNavigate}
        type="submit"
      >
        <span className="grid size-11 cursor-pointer place-items-center rounded-full bg-card shadow-card group-focus-visible:ring-2 group-focus-visible:ring-foreground">
          <X aria-hidden="true" />
        </span>
      </button>
    </form>

    <p aria-atomic="true" aria-live="polite" className="sr-only">
      {card && `${card.name} · ${card.number}. Flèches gauche et droite pour changer de carte.`}
    </p>

    {card && <PreviewSurface key={card.id} card={card} onNavigate={onNavigate} />}
  </dialog>
);

const variantLabels: Readonly<Record<Variant, string>> = {
  holo: "Holo",
  normal: "Normale",
  reverse: "Reverse",
};

interface PreviewSurfaceProps {
  card: CatalogCard;
  onNavigate: KeyboardEventHandler<HTMLButtonElement>;
}

const PreviewSurface = ({ card, onNavigate }: PreviewSurfaceProps): ReactElement => {
  const variants = card.variants ?? [];
  const [variant, setVariant] = useState(defaultVariant(variants));

  return (
    <div className="relative grid justify-items-center gap-4">
      <div className={cn(styles.frame, "relative aspect-card")}>
        <Suspense fallback={<CardImage card={card} priority />}>
          <HoloCard card={card} variant={variant} />
        </Suspense>
      </div>

      {variants.length > 1 && (
        <fieldset className="flex gap-1 rounded-full bg-card p-1 shadow-card">
          <legend className="sr-only">Version de la carte</legend>

          {variants.map((option) => (
            <button
              key={option}
              aria-pressed={option === variant}
              className="h-11 cursor-pointer rounded-full px-4 font-medium text-sm aria-pressed:bg-foreground aria-pressed:text-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground"
              onClick={(): void => setVariant(option)}
              onKeyDown={onNavigate}
              type="button"
            >
              {variantLabels[option]}
            </button>
          ))}
        </fieldset>
      )}
    </div>
  );
};
