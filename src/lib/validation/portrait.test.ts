import { describe, expect, it } from "vitest";
import { PORTRAIT_MAX_SIZE_BYTES, validatePortraitUpload } from "./portrait";

describe("portrait upload validation", () => {
  it.each(["image/jpeg", "image/png", "image/webp"])("accepts %s up to 5 MB", (type) => {
    expect(validatePortraitUpload(type, PORTRAIT_MAX_SIZE_BYTES)).toBeNull();
  });

  it("rejects unsupported formats and over-limit files", () => {
    expect(validatePortraitUpload("image/gif", 100)).toContain("Formato");
    expect(validatePortraitUpload("image/png", PORTRAIT_MAX_SIZE_BYTES + 1)).toContain("5 MB");
  });
});
