export const SCENE_RANGES = {
  brand: [0, 0.18],
  transitionOne: [0.18, 0.24],
  cycle: [0.24, 0.44],
  transitionTwo: [0.44, 0.5],
  roles: [0.5, 0.68],
  transitionThree: [0.68, 0.74],
  services: [0.74, 0.9],
  transitionFour: [0.9, 0.96],
  transform: [0.96, 1],
} as const satisfies Record<string, readonly [number, number]>;

export const SCENE_IDS = ["brand", "cycle", "roles", "services", "transform"] as const;
export type SceneId = (typeof SCENE_IDS)[number];

const CAMERA_TRANSITIONS = [
  { start: SCENE_RANGES.transitionOne[0], end: SCENE_RANGES.transitionOne[1], from: 0, to: -10 },
  { start: SCENE_RANGES.transitionTwo[0], end: SCENE_RANGES.transitionTwo[1], from: -10, to: -20 },
  { start: SCENE_RANGES.transitionThree[0], end: SCENE_RANGES.transitionThree[1], from: -20, to: -30 },
  { start: SCENE_RANGES.transitionFour[0], end: SCENE_RANGES.transitionFour[1], from: -30, to: -40 },
] as const;

export function clampProgress(progress: number): number {
  return Math.min(1, Math.max(0, progress));
}

export function sceneProgress(progress: number, scene: SceneId): number {
  const [start, end] = SCENE_RANGES[scene];
  if (progress <= start) return 0;
  if (progress >= end) return 1;
  return (progress - start) / (end - start);
}

export function easeInOutCubic(value: number): number {
  const t = clampProgress(value);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function sceneIndexAt(progress: number): number {
  const p = clampProgress(progress);
  return SCENE_IDS.findIndex((_, index) => {
    const nextScene = SCENE_IDS[index + 1];
    return nextScene === undefined || p < SCENE_RANGES[nextScene][0];
  });
}

export function cameraDepth(progress: number): number {
  const p = clampProgress(progress);
  for (const transition of CAMERA_TRANSITIONS) {
    if (p < transition.start) return transition.from;
    if (p <= transition.end) {
      const progressInTransition = (p - transition.start) / (transition.end - transition.start);
      const eased = easeInOutCubic(progressInTransition);
      return transition.from + (transition.to - transition.from) * eased;
    }
  }
  return -40;
}

export function progressForSceneIndex(index: number): number {
  const safeIndex = Math.min(SCENE_IDS.length - 1, Math.max(0, Math.trunc(index)));
  const [start, end] = SCENE_RANGES[SCENE_IDS[safeIndex]];
  return (start + end) / 2;
}
