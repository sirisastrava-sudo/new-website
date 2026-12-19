type SceneRange = readonly [number, number];
type SceneRanges = {
  brand: SceneRange;
  transitionOne: SceneRange;
  cycle: SceneRange;
  transitionTwo: SceneRange;
  roles: SceneRange;
  transitionThree: SceneRange;
  services: SceneRange;
  transitionFour: SceneRange;
  transform: SceneRange;
};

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
} as const satisfies SceneRanges;

export const SCENE_IDS = ["brand", "cycle", "roles", "services", "transform"] as const;
export type SceneId = (typeof SCENE_IDS)[number];

export type SceneOffset = { top: number; bottom: number };
type SceneTransition = readonly [number, number];

type Point3 = readonly [number, number, number];
export type CameraPose = { position: Point3; target: Point3 };
export type MutableCameraPose = { position: [number, number, number]; target: [number, number, number] };

let activeRanges: SceneRanges = SCENE_RANGES;
let activeTransitions: readonly SceneTransition[] = getTransitions(SCENE_RANGES);

function getTransitions(ranges: SceneRanges): readonly SceneTransition[] {
  return [
    ranges.transitionOne,
    ranges.transitionTwo,
    ranges.transitionThree,
    ranges.transitionFour,
  ];
}

export function sceneRangesForLayout(scenes: readonly SceneOffset[], scrollTravel: number): SceneRanges {
  if (scenes.length !== SCENE_IDS.length || scrollTravel <= 0) return SCENE_RANGES;
  const progressAt = (offset: number) => clampProgress(offset / scrollTravel);
  return {
    brand: [0, progressAt(scenes[0]!.bottom)],
    transitionOne: [progressAt(scenes[0]!.bottom), progressAt(scenes[1]!.top)],
    cycle: [progressAt(scenes[1]!.top), progressAt(scenes[1]!.bottom)],
    transitionTwo: [progressAt(scenes[1]!.bottom), progressAt(scenes[2]!.top)],
    roles: [progressAt(scenes[2]!.top), progressAt(scenes[2]!.bottom)],
    transitionThree: [progressAt(scenes[2]!.bottom), progressAt(scenes[3]!.top)],
    services: [progressAt(scenes[3]!.top), progressAt(scenes[3]!.bottom)],
    transitionFour: [progressAt(scenes[3]!.bottom), progressAt(scenes[4]!.top)],
    transform: [progressAt(scenes[4]!.top), 1],
  };
}

export function updateSceneTimelineLayout(scenes: readonly SceneOffset[], scrollTravel: number): void {
  activeRanges = sceneRangesForLayout(scenes, scrollTravel);
  activeTransitions = getTransitions(activeRanges);
}

const CAMERA_POSES: readonly CameraPose[] = [
  { position: [0, 0, 9.2], target: [0, 0, 0] },
  { position: [-0.08, 0.1, -0.8], target: [0, 0, -10] },
  { position: [0.1, 0, -10.8], target: [0, 0, -20] },
  { position: [-0.1, -0.08, -20.8], target: [0, 0, -30] },
  { position: [0, 0, -30.8], target: [0, 0, -40] },
];

export function clampProgress(progress: number): number {
  return Math.min(1, Math.max(0, progress));
}

export function sceneProgress(progress: number, scene: SceneId): number {
  const [start, end] = activeRanges[scene];
  if (progress <= start) return 0;
  if (progress >= end) return 1;
  return (progress - start) / (end - start);
}

export function sceneVisibility(progress: number, scene: SceneId): number {
  const p = clampProgress(progress);
  const index = SCENE_IDS.indexOf(scene);
  const entry = index > 0 ? activeTransitions[index - 1] : undefined;
  const exit = index < SCENE_IDS.length - 1 ? activeTransitions[index] : undefined;
  const fadeIn = entry
    ? easeInOutCubic((p - entry[0]) / (entry[1] - entry[0]))
    : 1;
  const fadeOut = exit
    ? 1 - easeInOutCubic((p - exit[0]) / (exit[1] - exit[0]))
    : 1;
  return Math.min(fadeIn, fadeOut);
}

export function easeInOutCubic(value: number): number {
  const t = clampProgress(value);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function catmullRom(from: number, start: number, end: number, to: number, progress: number): number {
  const t2 = progress * progress;
  const t3 = t2 * progress;
  return 0.5 * (
    2 * start +
    (-from + end) * progress +
    (2 * from - 5 * start + 4 * end - to) * t2 +
    (-from + 3 * start - 3 * end + to) * t3
  );
}

function interpolatePose(segment: number, progress: number, output?: MutableCameraPose): CameraPose {
  const from = CAMERA_POSES[Math.max(0, segment - 1)]!;
  const start = CAMERA_POSES[segment]!;
  const end = CAMERA_POSES[segment + 1]!;
  const to = CAMERA_POSES[Math.min(CAMERA_POSES.length - 1, segment + 2)]!;
  const position: [number, number, number] = output?.position ?? [0, 0, 0];
  const target: [number, number, number] = output?.target ?? [0, 0, 0];
  for (let axis = 0; axis < 3; axis += 1) {
    position[axis] = catmullRom(from.position[axis], start.position[axis], end.position[axis], to.position[axis], progress);
    target[axis] = catmullRom(from.target[axis], start.target[axis], end.target[axis], to.target[axis], progress);
  }
  return output ?? { position, target };
}

export function cameraPoseAt(progress: number, output?: MutableCameraPose): CameraPose {
  const p = clampProgress(progress);
  for (let segment = 0; segment < activeTransitions.length; segment += 1) {
    const [start, end] = activeTransitions[segment]!;
    if (p < start) return CAMERA_POSES[segment]!;
    if (p <= end) {
      const localProgress = easeInOutCubic((p - start) / (end - start));
      return interpolatePose(segment, localProgress, output);
    }
  }
  return CAMERA_POSES[CAMERA_POSES.length - 1]!;
}

export function sceneIndexAt(progress: number): number {
  const p = clampProgress(progress);
  return SCENE_IDS.findIndex((_, index) => {
    const nextScene = SCENE_IDS[index + 1];
    return nextScene === undefined || p < activeRanges[nextScene][0];
  });
}

export function cameraDepth(progress: number): number {
  return cameraPoseAt(progress).target[2];
}

export function progressForSceneIndex(index: number): number {
  const safeIndex = Math.min(SCENE_IDS.length - 1, Math.max(0, Math.trunc(index)));
  const [start, end] = activeRanges[SCENE_IDS[safeIndex]];
  return (start + end) / 2;
}
