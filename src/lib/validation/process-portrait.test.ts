// @vitest-environment jsdom
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { processPortraitImage } from "./process-portrait";
import { PORTRAIT_MAX_DIMENSION, PORTRAIT_MAX_SIZE_BYTES } from "./portrait";

const originalGetContext = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, "getContext");
const originalToBlob = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, "toBlob");
const drawImage = vi.fn();
const getContext = vi.fn();
const toBlob = vi.fn();
const close = vi.fn();
let bitmapSize = { width: 1200, height: 800 };
let encodedSize = 256 * 1024;
let encodedMime: string | null = "image/webp";
let imageBitmapMock: ReturnType<typeof vi.fn>;

function signatureBytes(type: string, size: number) {
  const bytes = new Uint8Array(size);
  if (type === "image/jpeg") bytes.set([0xff, 0xd8, 0xff]);
  else if (type === "image/png") bytes.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  else if (type === "image/webp") {
    bytes.set([0x52, 0x49, 0x46, 0x46]);
    bytes.set([0x57, 0x45, 0x42, 0x50], 8);
  }
  return bytes;
}

function makeFile(type: string, size = 128) {
  return new File([signatureBytes(type, size)], `source.${type.split("/")[1]}`, { type });
}

function makeEncodedBlob(type: string, size: number) {
  return new Blob([signatureBytes(type, size)], { type });
}

beforeAll(() => {
  Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
    configurable: true,
    value: getContext,
  });
  Object.defineProperty(HTMLCanvasElement.prototype, "toBlob", {
    configurable: true,
    value: toBlob,
  });
});

afterAll(() => {
  if (originalGetContext) Object.defineProperty(HTMLCanvasElement.prototype, "getContext", originalGetContext);
  else delete (HTMLCanvasElement.prototype as Partial<HTMLCanvasElement>).getContext;
  if (originalToBlob) Object.defineProperty(HTMLCanvasElement.prototype, "toBlob", originalToBlob);
  else delete (HTMLCanvasElement.prototype as Partial<HTMLCanvasElement>).toBlob;
});

describe("browser portrait processing", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    bitmapSize = { width: 1200, height: 800 };
    encodedSize = 256 * 1024;
    encodedMime = "image/webp";
    getContext.mockReturnValue({ drawImage });
    imageBitmapMock = vi.fn(async () => ({ ...bitmapSize, close }));
    vi.stubGlobal("createImageBitmap", imageBitmapMock);
    toBlob.mockImplementation((callback: BlobCallback, type: string, quality?: number) => {
      const actualType = encodedMime ?? type;
      const size = type === "image/webp" && quality !== undefined && quality <= 0.74 ? Math.min(encodedSize, PORTRAIT_MAX_SIZE_BYTES - 128) : encodedSize;
      callback(makeEncodedBlob(actualType, size));
    });
  });

  afterEach(() => vi.unstubAllGlobals());

  it("rejects selections over 20 MB before decoding or uploading", async () => {
    const file = new File([new Uint8Array(20 * 1024 * 1024 + 1)], "too-large.png", { type: "image/png" });
    const result = await processPortraitImage(file);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain("20 MB");
    expect(imageBitmapMock).not.toHaveBeenCalled();
    expect(toBlob).not.toHaveBeenCalled();
  });

  it("rejects unsupported formats before image decoding", async () => {
    const file = new File([new Uint8Array([1, 2, 3, 4])], "animation.gif", { type: "image/gif" });
    const result = await processPortraitImage(file);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain("JPEG, PNG ou WebP");
    expect(imageBitmapMock).not.toHaveBeenCalled();
  });

  it("downsizing keeps aspect ratio, caps the long side at 2048, and encodes WebP at 90% initially", async () => {
    bitmapSize = { width: 4000, height: 2000 };
    const result = await processPortraitImage(makeFile("image/png", 6 * 1024 * 1024));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.image.width).toBe(PORTRAIT_MAX_DIMENSION);
    expect(result.image.height).toBe(1024);
    expect(result.image.width / result.image.height).toBe(2);
    expect(result.image.contentType).toBe("image/webp");
    expect(result.image.file.size).toBeLessThanOrEqual(PORTRAIT_MAX_SIZE_BYTES);
    expect(toBlob.mock.calls[0]?.[1]).toBe("image/webp");
    expect(toBlob.mock.calls[0]?.[2]).toBe(0.9);
    expect(drawImage).toHaveBeenCalledWith(expect.any(Object), 0, 0, 2048, 1024);
  });

  it("does not upscale small images", async () => {
    bitmapSize = { width: 640, height: 480 };
    const result = await processPortraitImage(makeFile("image/jpeg", 96 * 1024));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.image.width).toBe(640);
    expect(result.image.height).toBe(480);
    expect(drawImage).toHaveBeenCalledWith(expect.any(Object), 0, 0, 640, 480);
  });

  it("reduces WebP quality until an image that began over 5 MB fits the bucket", async () => {
    bitmapSize = { width: 2048, height: 1536 };
    encodedSize = PORTRAIT_MAX_SIZE_BYTES + 128 * 1024;
    const result = await processPortraitImage(makeFile("image/png", 7 * 1024 * 1024));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.image.originalSize).toBeGreaterThan(PORTRAIT_MAX_SIZE_BYTES);
    expect(result.image.file.size).toBeLessThanOrEqual(PORTRAIT_MAX_SIZE_BYTES);
    expect(toBlob.mock.calls.map((call) => call[2])).toEqual(expect.arrayContaining([0.9, 0.82, 0.74]));
  });

  it("returns a clear size error when the browser cannot produce an uploadable output", async () => {
    bitmapSize = { width: 4000, height: 3000 };
    toBlob.mockImplementation((callback: BlobCallback) => callback(null));
    const result = await processPortraitImage(makeFile("image/png", 6 * 1024 * 1024));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain("5 MB");
  });

  it("keeps transparent PNG pixels on the alpha-enabled canvas and prefers WebP output", async () => {
    bitmapSize = { width: 300, height: 500 };
    const result = await processPortraitImage(makeFile("image/png"));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.image.contentType).toBe("image/webp");
    expect(getContext).toHaveBeenCalledWith("2d", { alpha: true });
    expect(toBlob.mock.calls[0]?.[1]).toBe("image/webp");
    // Processing never paints an opaque background; transparent PNG alpha reaches the encoder.
    expect(drawImage).toHaveBeenCalledOnce();
  });

  it("falls back to the original supported file when WebP encoding is unavailable and it already fits", async () => {
    encodedMime = "image/png";
    bitmapSize = { width: 400, height: 300 };
    const original = makeFile("image/png", 100 * 1024);
    const result = await processPortraitImage(original);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.image.file).toBeInstanceOf(File);
    expect(result.image.contentType).toBe("image/png");
    expect(result.image.file.size).toBe(original.size);
  });
});
