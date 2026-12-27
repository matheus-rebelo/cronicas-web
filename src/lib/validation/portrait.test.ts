import { describe, expect, it } from "vitest";
import { detectPortraitMime, PORTRAIT_MAX_SIZE_BYTES, validatePortraitUpload } from "./portrait";

describe("portrait upload validation", () => {
  it.each(["image/jpeg", "image/png", "image/webp"])("accepts %s up to 5 MB", (type) => {
    expect(validatePortraitUpload(type, PORTRAIT_MAX_SIZE_BYTES)).toBeNull();
  });

  it("rejects unsupported formats and over-limit files", () => {
    expect(validatePortraitUpload("image/gif", 100)).toContain("Formato");
    expect(validatePortraitUpload("image/png", PORTRAIT_MAX_SIZE_BYTES + 1)).toContain("5 MB");
  });

  it("identifies actual JPEG, PNG, and WebP signatures before setting contentType", () => {
    expect(detectPortraitMime(new Uint8Array([0xff, 0xd8, 0xff, 0x00]))).toBe("image/jpeg");
    expect(detectPortraitMime(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))).toBe("image/png");
    expect(detectPortraitMime(new Uint8Array([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50]))).toBe("image/webp");
    expect(detectPortraitMime(new Uint8Array([0, 1, 2, 3]))).toBeNull();
  });
});
