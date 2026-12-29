import { PORTRAIT_ACCEPTED_TYPES, PORTRAIT_INPUT_MAX_SIZE_BYTES } from "@/lib/validation/portrait";

export type PortraitTransferSource = { kind: "file"; file: File } | { kind: "url"; url: string } | null;
export type ExternalPortraitResult = { ok: true; file: File } | { ok: false; error: string };

const IMAGE_MIMES = new Set<string>(PORTRAIT_ACCEPTED_TYPES);

export function validateExternalPortraitUrl(value: string, baseUrl?: string): URL | null {
  try {
    const url = baseUrl ? new URL(value, baseUrl) : new URL(value);
    if ((url.protocol !== "http:" && url.protocol !== "https:") || url.username || url.password) return null;
    return url;
  } catch {
    return null;
  }
}

export function readPortraitTransferSource(transfer: Pick<DataTransfer, "files" | "items" | "getData">): PortraitTransferSource {
  const files = Array.from(transfer.files ?? []);
  const firstFile = files.find((file) => file.type.startsWith("image/")) ?? files[0];
  if (firstFile) return { kind: "file", file: firstFile };

  for (const item of Array.from(transfer.items ?? [])) {
    if (item.kind !== "file") continue;
    const file = item.getAsFile();
    if (file) return { kind: "file", file };
  }

  const uriList = transfer.getData("text/uri-list")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .find((line) => line && !line.startsWith("#"));
  if (uriList) {
    const url = validateExternalPortraitUrl(uriList);
    if (url) return { kind: "url", url: url.toString() };
  }

  const html = transfer.getData("text/html");
  if (html) {
    // DOMParser creates an inert document; markup is inspected, never inserted into the page.
    const source = new DOMParser().parseFromString(html, "text/html").querySelector("img[src]")?.getAttribute("src");
    if (source) {
      const url = validateExternalPortraitUrl(source);
      if (url) return { kind: "url", url: url.toString() };
    }
  }

  const plainText = transfer.getData("text/plain").trim();
  if (plainText) {
    const url = validateExternalPortraitUrl(plainText);
    if (url) return { kind: "url", url: url.toString() };
  }
  return null;
}

export async function readClipboardPortraitSource(items: readonly ClipboardItem[]): Promise<PortraitTransferSource> {
  for (const item of items) {
    const mime = item.types.find((type) => IMAGE_MIMES.has(type.toLowerCase()));
    if (mime) {
      const blob = await item.getType(mime);
      if (blob.size > PORTRAIT_INPUT_MAX_SIZE_BYTES) {
        throw new Error("A imagem da área de transferência excede 20 MB.");
      }
      const normalizedMime = mime.toLowerCase();
      const extension = normalizedMime === "image/jpeg" ? "jpg" : normalizedMime === "image/png" ? "png" : "webp";
      return { kind: "file", file: new File([blob], `imagem-da-area-de-transferencia.${extension}`, { type: normalizedMime }) };
    }

    const htmlType = item.types.find((type) => type.toLowerCase() === "text/html");
    if (htmlType) {
      const html = await (await item.getType(htmlType)).text();
      const source = new DOMParser().parseFromString(html, "text/html").querySelector("img[src]")?.getAttribute("src");
      if (source) {
        const url = validateExternalPortraitUrl(source);
        if (url) return { kind: "url", url: url.toString() };
      }
    }

    const plainType = item.types.find((type) => type.toLowerCase() === "text/plain");
    if (plainType) {
      const plain = (await item.getType(plainType)).text();
      const url = validateExternalPortraitUrl(await plain);
      if (url) return { kind: "url", url: url.toString() };
    }
  }
  return null;
}

async function readLimitedResponse(response: Response, mime: string): Promise<Blob | null> {
  const length = Number(response.headers.get("content-length"));
  if (Number.isFinite(length) && length > PORTRAIT_INPUT_MAX_SIZE_BYTES) return null;

  if (!response.body?.getReader) {
    const blob = await response.blob();
    return blob.size <= PORTRAIT_INPUT_MAX_SIZE_BYTES ? blob : null;
  }

  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let bytesRead = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytesRead += value.byteLength;
      if (bytesRead > PORTRAIT_INPUT_MAX_SIZE_BYTES) {
        await reader.cancel();
        return null;
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const safeChunks = chunks.map((chunk) => {
    const buffer = new ArrayBuffer(chunk.byteLength);
    new Uint8Array(buffer).set(chunk);
    return buffer;
  });
  return new Blob(safeChunks, { type: mime });
}

export async function fetchExternalPortraitFile(value: string, fetcher: typeof fetch = fetch): Promise<ExternalPortraitResult> {
  const url = validateExternalPortraitUrl(value);
  if (!url) return { ok: false, error: "Informe uma URL direta válida iniciada por http:// ou https://." };

  try {
    const response = await fetcher(url, { mode: "cors", credentials: "omit", redirect: "follow" });
    if (!response.ok) {
      return { ok: false, error: "A origem não permitiu carregar a imagem. Tente Copiar imagem e depois colá-la." };
    }
    const finalUrl = validateExternalPortraitUrl(response.url || url.toString());
    if (!finalUrl) return { ok: false, error: "A URL redirecionou para um protocolo não aceito." };

    const mime = response.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase() ?? "";
    if (mime && !IMAGE_MIMES.has(mime) && mime !== "application/octet-stream") {
      return { ok: false, error: "A URL não retornou JPEG, PNG ou WebP. Tente Copiar imagem e depois colá-la." };
    }
    const blob = await readLimitedResponse(response, mime);
    if (!blob) return { ok: false, error: "A imagem externa excede 20 MB. Use uma imagem menor." };
    if (!blob.size) return { ok: false, error: "A origem retornou uma imagem vazia." };

    // Some image hosts serve valid image bytes as application/octet-stream. Leave
    // File.type empty in that case so the shared processor validates the signature.
    const outputMime = IMAGE_MIMES.has(mime) ? mime : IMAGE_MIMES.has(blob.type.toLowerCase()) ? blob.type.toLowerCase() : "";
    const extension = outputMime === "image/jpeg" ? "jpg" : outputMime === "image/png" ? "png" : outputMime === "image/webp" ? "webp" : "img";
    return { ok: true, file: new File([blob], `imagem-externa.${extension}`, { type: outputMime }) };
  } catch {
    return { ok: false, error: "Não foi possível carregar esta imagem externa por CORS ou indisponibilidade da origem. Tente Copiar imagem e depois colá-la." };
  }
}
