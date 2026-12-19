import { describe, expect, it } from "vitest";
import {
  cameraDepth,
  easeInOutCubic,
  progressForSceneIndex,
  SCENE_IDS,
  SCENE_RANGES,
  sceneIndexAt,
  sceneProgress,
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
