import { describe, expect, it } from "vitest";
import { detectImageType, safeOriginalName } from "./media";

describe("media validation helpers", () => {
  it("recognizes supported image signatures instead of trusting file extensions", () => {
    expect(detectImageType(Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))).toEqual({ extension: "png", contentType: "image/png" });
    expect(detectImageType(Uint8Array.from([0xff, 0xd8, 0xff]))?.contentType).toBe("image/jpeg");
    expect(detectImageType(new TextEncoder().encode("not an image"))).toBeNull();
  });

  it("removes path separators and control characters from the display filename", () => {
    expect(safeOriginalName("..\\folder/\u0000image.png")).toBe(".._folder_image.png");
  });
});
