export type QualityTier = "high" | "medium" | "low";

type DeviceCapabilities = {
  hardwareConcurrency?: number;
  deviceMemory?: number;
  coarsePointer: boolean;
};

export function selectQualityTier(device: DeviceCapabilities): QualityTier {
  if (device.coarsePointer || (device.deviceMemory !== undefined && device.deviceMemory <= 4)) return "low";
  if (device.hardwareConcurrency !== undefined && device.hardwareConcurrency <= 6) return "medium";
  return "high";
}

export const QUALITY_SETTINGS: Record<QualityTier, { dpr: number; particles: number }> = {
  high: { dpr: 2, particles: 120 },
  medium: { dpr: 1.5, particles: 60 },
  low: { dpr: 1, particles: 20 },
};

export function downgradeQuality(tier: QualityTier): QualityTier {
  if (tier === "high") return "medium";
  return "low";
}
