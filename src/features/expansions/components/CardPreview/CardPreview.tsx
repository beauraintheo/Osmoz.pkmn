import type { CatalogCard } from "@osmoztcg/catalog/schemas";
import { X } from "lucide-react";
import type { KeyboardEventHandler, ReactElement, Ref } from "react";

import { cn } from "@/lib/utils";

import { CardImage } from "../CardImage";

import styles from "./CardPreview.module.css";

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

    {card && (
      <div
        className={cn(
          styles.frame,
          "relative grid aspect-card place-items-center overflow-hidden rounded-card bg-card shadow-card",
        )}
      >
        <CardImage key={card.id} card={card} priority />
      </div>
    )}
  </dialog>
);
