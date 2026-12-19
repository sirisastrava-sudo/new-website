import { describe, expect, it } from "vitest";
import { downgradeQuality, QUALITY_SETTINGS, selectQualityTier } from "../quality";

describe("home rendering quality", () => {
  it("selects conservative tiers for mobile and constrained devices", () => {
    expect(selectQualityTier({ coarsePointer: true, hardwareConcurrency: 12, deviceMemory: 16 })).toBe("low");
    expect(selectQualityTier({ coarsePointer: false, hardwareConcurrency: 4, deviceMemory: 8 })).toBe("medium");
    expect(selectQualityTier({ coarsePointer: false, hardwareConcurrency: 12, deviceMemory: 16 })).toBe("high");
  });

  it("caps render density and downgrades once when frame time is slow", () => {
    expect(QUALITY_SETTINGS.high.dpr).toBe(2);
    expect(QUALITY_SETTINGS.medium.dpr).toBe(1.5);
    expect(QUALITY_SETTINGS.low.dpr).toBe(1);
    expect(QUALITY_SETTINGS.high.particles).toBeGreaterThan(QUALITY_SETTINGS.medium.particles);
    expect(QUALITY_SETTINGS.medium.particles).toBeGreaterThan(QUALITY_SETTINGS.low.particles);
    expect(downgradeQuality("high")).toBe("medium");
    expect(downgradeQuality("medium")).toBe("low");
    expect(downgradeQuality("low")).toBe("low");
  });
});
