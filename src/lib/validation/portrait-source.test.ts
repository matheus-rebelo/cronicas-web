// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import {
  fetchExternalPortraitFile,
  readClipboardPortraitSource,
  readPortraitTransferSource,
  validateExternalPortraitUrl,
} from "./portrait-source";
import { PORTRAIT_INPUT_MAX_SIZE_BYTES } from "./portrait";

function transfer(text: Record<string, string>, files: File[] = []): DataTransfer {
  return {
    files: files as unknown as FileList,
    items: [] as unknown as DataTransferItemList,
    getData: (type: string) => text[type] ?? "",
  } as unknown as DataTransfer;
}

describe("portrait source extraction and external loading", () => {
  it("accepts only credential-free HTTP/HTTPS image URLs", () => {
    expect(validateExternalPortraitUrl("https://images.example/pj.png")?.protocol).toBe("https:");
    expect(validateExternalPortraitUrl("http://images.example/pj.jpg")?.protocol).toBe("http:");
    expect(validateExternalPortraitUrl("javascript:alert(1)")).toBeNull();
    expect(validateExternalPortraitUrl("data:image/png;base64,AA==")).toBeNull();
    expect(validateExternalPortraitUrl("file:///private/image.png")).toBeNull();
    expect(validateExternalPortraitUrl("https://user:password@images.example/pj.png")).toBeNull();
  });

  it("extracts an image URL from a browser tab URI list or inert HTML without injecting markup", () => {
    expect(readPortraitTransferSource(transfer({ "text/uri-list": "# copied image\r\nhttps://images.example/tab.png" })))
      .toEqual({ kind: "url", url: "https://images.example/tab.png" });
    expect(readPortraitTransferSource(transfer({ "text/html": '<img src="https://images.example/from-html.webp"><script>window.injected=true</script>' })))
      .toEqual({ kind: "url", url: "https://images.example/from-html.webp" });
    expect((window as Window & { injected?: boolean }).injected).toBeUndefined();
    expect(readPortraitTransferSource(transfer({ "text/html": '<img src="javascript:alert(1)">' }))).toBeNull();
  });

  it("prefers a transferred local File over HTML or URL metadata", () => {
    const file = new File(["image"], "dropped.png", { type: "image/png" });
    expect(readPortraitTransferSource(transfer({ "text/uri-list": "https://images.example/other.png" }, [file])))
      .toEqual({ kind: "file", file });
  });

  it("fetches an allowed external image directly and returns a File for the shared processor", async () => {
    const blob = new Blob([new Uint8Array([1, 2, 3])], { type: "image/png" });
    const fetcher = vi.fn(async () => ({
      ok: true,
      url: "https://images.example/direct.png",
      headers: new Headers({ "content-type": "image/png", "content-length": String(blob.size) }),
      body: null,
      blob: async () => blob,
    }) as unknown as Response);
    const result = await fetchExternalPortraitFile("https://images.example/direct.png", fetcher);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.file.type).toBe("image/png");
      expect(result.file.size).toBe(blob.size);
    }
    expect(fetcher).toHaveBeenCalledWith(new URL("https://images.example/direct.png"), expect.objectContaining({ mode: "cors", credentials: "omit" }));
  });

  it("does not fetch rejected URL protocols and reports CORS/network failures clearly", async () => {
    const fetcher = vi.fn();
    const rejected = await fetchExternalPortraitFile("javascript:alert(1)", fetcher);
    expect(rejected.ok).toBe(false);
    expect(fetcher).not.toHaveBeenCalled();

    const failed = await fetchExternalPortraitFile("https://blocked.example/image.png", async () => { throw new TypeError("cors"); });
    expect(failed.ok).toBe(false);
    if (!failed.ok) expect(failed.error).toContain("Copiar imagem");
  });

  it("rejects excessive content-length before reading a remote body", async () => {
    const blob = new Blob([new Uint8Array([1])], { type: "image/png" });
    const blobRead = vi.fn(async () => blob);
    const result = await fetchExternalPortraitFile("https://images.example/large.png", async () => ({
      ok: true,
      url: "https://images.example/large.png",
      headers: new Headers({ "content-type": "image/png", "content-length": String(PORTRAIT_INPUT_MAX_SIZE_BYTES + 1) }),
      body: null,
      blob: blobRead,
    }) as unknown as Response);
    expect(result.ok).toBe(false);
    expect(blobRead).not.toHaveBeenCalled();
    if (!result.ok) expect(result.error).toContain("20 MB");
  });

  it("lets the shared signature validator inspect an octet-stream image response", async () => {
    const bytes = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    const opaqueImage = new Blob([bytes], { type: "application/octet-stream" });
    const result = await fetchExternalPortraitFile("https://images.example/opaque-image", async () => ({
      ok: true,
      url: "https://images.example/opaque-image",
      headers: new Headers({ "content-type": "application/octet-stream" }),
      body: null,
      blob: async () => opaqueImage,
    }) as unknown as Response);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.file.type).toBe("");
  });

  it("reads clipboard images or safely copied image markup", async () => {
    const fileBlob = new Blob(["clipboard image"], { type: "image/png" });
    const imageItem = { types: ["image/png"], getType: async () => fileBlob } as unknown as ClipboardItem;
    const imageSource = await readClipboardPortraitSource([imageItem]);
    expect(imageSource?.kind).toBe("file");
    if (imageSource?.kind === "file") expect(imageSource.file.type).toBe("image/png");

    const htmlItem = { types: ["text/html"], getType: async () => new Blob(['<img src="https://images.example/clipboard.webp">'], { type: "text/html" }) } as unknown as ClipboardItem;
    expect(await readClipboardPortraitSource([htmlItem])).toEqual({ kind: "url", url: "https://images.example/clipboard.webp" });
  });
});
