export interface Pose {
  backgroundX: number;
  backgroundY: number;
  glareO: number;
  glareX: number;
  glareY: number;
  rotateX: number;
  rotateY: number;
}

export interface SpringSettings {
  damping: number;
  stiffness: number;
}

export interface SpringState {
  current: Pose;
  last: Pose;
}

export const interactSpring: SpringSettings = { damping: 0.25, stiffness: 0.066 };
export const snapSpring: SpringSettings = { damping: 0.06, stiffness: 0.01 };

export const restPose: Pose = {
  backgroundX: 50,
  backgroundY: 50,
  glareO: 0,
  glareX: 50,
  glareY: 50,
  rotateX: 0,
  rotateY: 0,
};

const precision = 0.01;

const keys = Object.keys(restPose).filter((key): key is keyof Pose => key in restPose);

const clamp = (value: number, min = 0, max = 100): number => Math.min(Math.max(value, min), max);

const round = (value: number): number => Number.parseFloat(value.toFixed(3));

const adjust = (value: number, toMin: number, toMax: number): number =>
  round(toMin + ((toMax - toMin) * value) / 100);

export const pointerPose = (x: number, y: number): Pose => {
  const percentX = clamp(round(x * 100));
  const percentY = clamp(round(y * 100));

  return {
    backgroundX: adjust(percentX, 37, 63),
    backgroundY: adjust(percentY, 33, 67),
    glareO: 1,
    glareX: percentX,
    glareY: percentY,
    rotateX: round(-(percentX - 50) / 3.5),
    rotateY: round((percentY - 50) / 3.5),
  };
};

export const stepSpring = (
  { current, last }: SpringState,
  target: Pose,
  { damping, stiffness }: SpringSettings,
  elapsed: number,
): SpringState & { settled: boolean } => {
  const dt = (elapsed * 60) / 1000;
  const moves = keys.map((key) => {
    const delta = target[key] - current[key];
    const velocity = (current[key] - last[key]) / (dt || 1 / 60);
    const shift = (velocity + (stiffness * delta - damping * velocity)) * dt;
    const settled = Math.abs(shift) < precision && Math.abs(delta) < precision;

    return [key, settled ? target[key] : current[key] + shift, settled] as const;
  });
  const next: Pose = {
    ...current,
    ...Object.fromEntries(moves.map(([key, value]) => [key, value])),
  };

  return { current: next, last: current, settled: moves.every(([, , settled]) => settled) };
};

export const poseStyle = ({
  backgroundX,
  backgroundY,
  glareO,
  glareX,
  glareY,
  rotateX,
  rotateY,
}: Pose): Record<string, string> => ({
  "--background-x": `${backgroundX}%`,
  "--background-y": `${backgroundY}%`,
  "--card-opacity": String(glareO),
  "--pointer-from-center": String(
    clamp(Math.hypot((glareY - 50) ** 2 + (glareX - 50) ** 2) / 50, 0, 1),
  ),
  "--pointer-from-left": String(glareX / 100),
  "--pointer-from-top": String(glareY / 100),
  "--pointer-x": `${glareX}%`,
  "--pointer-y": `${glareY}%`,
  "--rotate-x": `${rotateX}deg`,
  "--rotate-y": `${rotateY}deg`,
});
