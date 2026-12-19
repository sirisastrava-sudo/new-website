import { afterEach, describe, expect, it, vi } from "vitest";
import { getProgress, resetProgress, setProgress, subscribeProgress } from "../scroll/progressStore";

afterEach(() => {
  resetProgress();
});

describe("scroll progress store", () => {
  it("clamps the scroll value and notifies subscribers on meaningful changes", () => {
    const listener = vi.fn();
    const unsubscribe = subscribeProgress(listener);
    setProgress(0.35);
    setProgress(0.35);
    expect(getProgress()).toBe(0.35);
    expect(listener).toHaveBeenCalledTimes(1);
    unsubscribe();
  });

  it("does not allow progress outside the normalized scroll range", () => {
    setProgress(-1);
    expect(getProgress()).toBe(0);
    setProgress(3);
    expect(getProgress()).toBe(1);
  });
});
