import type { CatalogCard, Variant } from "@osmoztcg/catalog/schemas";
import { type PointerEvent, type ReactElement, useEffect, useRef, useState } from "react";

import { holoAttributes } from "../../holoEffect";
import {
  interactSpring,
  type Pose,
  pointerPose,
  poseStyle,
  restPose,
  type SpringSettings,
  type SpringState,
  snapSpring,
  stepSpring,
} from "../../holoSpring";
import { CardImage } from "../CardImage";

import "./effects/holo.css";

interface HoloCardProps {
  card: CatalogCard;
  variant?: Variant;
}

interface Motion {
  frame: number | null;
  settings: SpringSettings;
  state: SpringState;
  target: Pose;
  time: number | null;
}

const idle = (): Motion => ({
  frame: null,
  settings: snapSpring,
  state: { current: restPose, last: restPose },
  target: restPose,
  time: null,
});

export const HoloCard = ({ card, variant }: HoloCardProps): ReactElement => {
  const element = useRef<HTMLDivElement>(null);
  const motion = useRef<Motion>(idle());
  const [seed] = useState(() => ({ x: Math.random(), y: Math.random() }));

  const seedFront = (node: HTMLDivElement | null): void => {
    node?.style.setProperty("--seedx", String(seed.x));
    node?.style.setProperty("--seedy", String(seed.y));
    node?.style.setProperty(
      "--cosmosbg",
      `${Math.floor(seed.x * 734)}px ${Math.floor(seed.y * 1280)}px`,
    );
  };

  useEffect(
    () => (): void => {
      if (motion.current.frame !== null) {
        cancelAnimationFrame(motion.current.frame);
      }
    },
    [],
  );

  if (card.image === null) {
    return <CardImage card={card} priority />;
  }

  const attributes = holoAttributes(card, variant);

  const render = (time: number): void => {
    const { settings, state, target, time: previous } = motion.current;
    const { settled, ...next } = stepSpring(state, target, settings, time - (previous ?? time));
    const style = poseStyle(next.current);

    for (const [name, value] of Object.entries(style)) {
      element.current?.style.setProperty(name, value);
    }

    motion.current = {
      ...motion.current,
      frame: settled ? null : requestAnimationFrame(render),
      state: next,
      time: settled ? null : time,
    };
  };

  const animate = (target: Pose, settings: SpringSettings): void => {
    motion.current = { ...motion.current, settings, target };

    if (motion.current.frame === null) {
      motion.current = { ...motion.current, frame: requestAnimationFrame(render) };
    }
  };

  const follow = (event: PointerEvent<HTMLDivElement>): void => {
    if (!event.isPrimary || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const { height, left, top, width } = event.currentTarget.getBoundingClientRect();

    if (width && height) {
      animate(
        pointerPose((event.clientX - left) / width, (event.clientY - top) / height),
        interactSpring,
      );
    }
  };

  const release = (): void => {
    animate(restPose, snapSpring);
  };

  return (
    <div
      ref={element}
      className="card interactive active size-full"
      data-number={attributes.number}
      data-rarity={attributes.rarity}
      data-subtypes={attributes.subtypes}
      data-supertype={attributes.supertype}
      data-trainer-gallery={attributes.trainerGallery}
      onPointerCancel={release}
      onPointerDown={follow}
      onPointerLeave={release}
      onPointerMove={follow}
      onPointerUp={release}
    >
      <div className="card__translater">
        <div className="card__rotator">
          <div ref={seedFront} className="card__front">
            <img
              alt={`${card.name} · ${card.number}`}
              decoding="async"
              fetchPriority="high"
              height={921}
              src={card.image}
              width={660}
            />

            <div className="card__shine" />

            <div className="card__glare" />
          </div>
        </div>
      </div>
    </div>
  );
};
