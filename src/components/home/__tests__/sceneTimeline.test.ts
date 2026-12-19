import { describe, expect, it } from "vitest";
import {
  cameraDepth,
  cameraPoseAt,
  easeInOutCubic,
  progressForSceneIndex,
  SCENE_IDS,
  SCENE_RANGES,
  sceneIndexAt,
  sceneProgress,
  sceneRangesForLayout,
  sceneVisibility,
} from "../scroll/sceneTimeline";

describe("home scene timeline", () => {
  it("defines ordered, contiguous ranges covering the complete scroll", () => {
    const ranges = Object.values(SCENE_RANGES);
    expect(ranges[0]?.[0]).toBe(0);
    expect(ranges.at(-1)?.[1]).toBe(1);
    for (let index = 1; index < ranges.length; index += 1) {
      expect(ranges[index]?.[0]).toBe(ranges[index - 1]?.[1]);
    }
  });

  it("holds the camera between the four eased transitions", () => {
    expect(cameraDepth(0)).toBe(0);
    expect(cameraDepth(0.18)).toBe(0);
    expect(cameraDepth(0.24)).toBe(-10);
    expect(cameraDepth(0.5)).toBe(-20);
    expect(cameraDepth(0.74)).toBe(-30);
    expect(cameraDepth(0.96)).toBe(-40);
    expect(cameraDepth(1)).toBe(-40);
    expect(SCENE_IDS).toEqual(["brand", "cycle", "roles", "services", "transform"]);
    let previousDepth = cameraDepth(0);
    for (let index = 1; index <= 100; index += 1) {
      const depth = cameraDepth(index / 100);
      expect(depth).toBeLessThanOrEqual(previousDepth);
      previousDepth = depth;
    }
  });

  it("keeps the active scene and 3D fade windows aligned with the scroll order", () => {
    const sceneCenters = [0.09, 0.34, 0.59, 0.82, 0.98];
    const sceneDepths = [0, -10, -20, -30, -40];
    SCENE_IDS.forEach((scene, index) => {
      expect(cameraPoseAt(sceneCenters[index]!).target[2]).toBe(sceneDepths[index]);
      expect(sceneVisibility(sceneCenters[index]!, scene)).toBe(1);
    });

    const transitionPairs = [
      { outgoing: "brand", incoming: "cycle", progress: 0.21 },
      { outgoing: "cycle", incoming: "roles", progress: 0.47 },
      { outgoing: "roles", incoming: "services", progress: 0.71 },
      { outgoing: "services", incoming: "transform", progress: 0.93 },
    ] as const;
    for (const transition of transitionPairs) {
      const outgoing = sceneVisibility(transition.progress, transition.outgoing);
      const incoming = sceneVisibility(transition.progress, transition.incoming);
      expect(outgoing).toBeCloseTo(0.5);
      expect(incoming).toBeCloseTo(0.5);
      expect(outgoing + incoming).toBeCloseTo(1);
    }
  });

  it("derives transition thresholds from responsive scene and spacer dimensions", () => {
    const layout = [
      { top: 0, bottom: 700 },
      { top: 880, bottom: 1840 },
      { top: 2020, bottom: 3060 },
      { top: 3220, bottom: 4300 },
      { top: 4480, bottom: 6900 },
    ];
    const ranges = sceneRangesForLayout(layout, 7000);

    expect(ranges.brand).toEqual([0, 0.1]);
    expect(ranges.transitionOne).toEqual([0.1, 0.12571428571428572]);
    expect(ranges.cycle).toEqual([0.12571428571428572, 0.26285714285714284]);
    expect(ranges.transitionTwo).toEqual([0.26285714285714284, 0.2885714285714286]);
    expect(ranges.roles).toEqual([0.2885714285714286, 0.43714285714285717]);
    expect(ranges.transitionThree).toEqual([0.43714285714285717, 0.46]);
    expect(ranges.services).toEqual([0.46, 0.6142857142857143]);
    expect(ranges.transitionFour).toEqual([0.6142857142857143, 0.64]);
    expect(ranges.transform).toEqual([0.64, 1]);
  });

  it("clamps scene progress and identifies the five active scene ranges", () => {
    expect(sceneProgress(-1, "transform")).toBe(0);
    expect(sceneProgress(2, "brand")).toBe(1);
    expect(sceneIndexAt(0.05)).toBe(0);
    expect(sceneIndexAt(0.3)).toBe(1);
    expect(sceneIndexAt(0.6)).toBe(2);
    expect(sceneIndexAt(0.8)).toBe(3);
    expect(sceneIndexAt(1)).toBe(4);
    expect(sceneIndexAt(0.2)).toBe(0);
    expect(progressForSceneIndex(0)).toBe(0.09);
    expect(progressForSceneIndex(4)).toBe(0.98);
  });

  it("uses a smooth cubic easing curve", () => {
    expect(easeInOutCubic(0)).toBe(0);
    expect(easeInOutCubic(0.5)).toBe(0.5);
    expect(easeInOutCubic(1)).toBe(1);
  });
});
