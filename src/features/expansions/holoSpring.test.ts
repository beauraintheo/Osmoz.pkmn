import { expect, it } from "vitest";

import {
  interactSpring,
  type Pose,
  pointerPose,
  poseStyle,
  restPose,
  type SpringState,
  stepSpring,
} from "./holoSpring";

it("oriente la carte et le reflet selon la position du pointeur", () => {
  expect(pointerPose(0.5, 0.5)).toEqual({ ...restPose, glareO: 1 });
  expect(pointerPose(1, 0)).toEqual({
    backgroundX: 63,
    backgroundY: 33,
    glareO: 1,
    glareX: 100,
    glareY: 0,
    rotateX: -14.286,
    rotateY: -14.286,
  });
  expect(pointerPose(2, -1)).toEqual(pointerPose(1, 0));
});

it("converge vers la cible puis se stabilise", () => {
  const target = pointerPose(1, 1);
  const settle = (state: SpringState, frames: number): SpringState & { settled: boolean } => {
    const next = stepSpring(state, target, interactSpring, 16);

    return next.settled || frames === 0 ? next : settle(next, frames - 1);
  };

  const first = stepSpring({ current: restPose, last: restPose }, target, interactSpring, 16);

  expect(first.settled).toBe(false);
  expect(first.current.glareX).toBeGreaterThan(restPose.glareX);
  expect(first.current.glareX).toBeLessThan(target.glareX);

  const final = settle(first, 2000);

  expect(final.settled).toBe(true);
  expect(final.current).toEqual(target);
});

it("expose la pose sous forme de variables CSS", () => {
  const pose: Pose = { ...restPose, glareO: 1, glareX: 100, glareY: 50, rotateX: -14 };

  expect(poseStyle(pose)).toMatchObject({
    "--card-opacity": "1",
    "--pointer-from-center": "1",
    "--pointer-from-left": "1",
    "--pointer-x": "100%",
    "--rotate-x": "-14deg",
  });
});
