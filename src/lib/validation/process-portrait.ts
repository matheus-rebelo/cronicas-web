import {
  detectPortraitMime,
  PORTRAIT_ACCEPTED_TYPES,
  PORTRAIT_INPUT_MAX_SIZE_BYTES,
  PORTRAIT_MAX_SIZE_BYTES,
  PORTRAIT_MAX_DIMENSION,
  validatePortraitUpload,
} from "@/lib/validation/portrait";

const OUTPUT_QUALITIES = [0.9, 0.82, 0.74, 0.66, 0.58, 0.5, 0.42, 0.34, 0.28];
const MINIMUM_MAX_DIMENSION = 256;

export type ProcessedPortraitImage = {
  file: File;
  contentType: (typeof PORTRAIT_ACCEPTED_TYPES)[number];
  width: number;
  height: number;
  originalSize: number;
};

export type PortraitProcessingResult =
  | { ok: true; image: ProcessedPortraitImage }
  | { ok: false; error: string };

type DecodedPortrait = {
  source: CanvasImageSource;
  width: number;
  height: number;
  close: () => void;
};

function initialDimensions(width: number, height: number) {
  const longestSide = Math.max(width, height);
  const scale = Math.min(1, PORTRAIT_MAX_DIMENSION / longestSide);
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

function reduceDimensions(width: number, height: number) {
  const scale = 0.82;
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

async function decodeImage(file: File): Promise<DecodedPortrait> {
  if (typeof globalThis.createImageBitmap === "function") {
    const bitmap = await globalThis.createImageBitmap(file);
    return { source: bitmap, width: bitmap.width, height: bitmap.height, close: () => bitmap.close() };
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = objectUrl;
    await image.decode();
    return {
      source: image,
      width: image.naturalWidth,
      height: image.naturalHeight,
      close: () => URL.revokeObjectURL(objectUrl),
    };
  } catch (error) {
    URL.revokeObjectURL(objectUrl);
    throw error;
  }
}

function encodeCanvas(canvas: HTMLCanvasElement, type: string, quality?: number): Promise<Blob | null> {
  return new Promise((resolve, reject) => {
    try {
      canvas.toBlob(resolve, type, quality);
    } catch (error) {
      reject(error);
    }
  });
}

function fallbackMime(sourceMime: string): (typeof PORTRAIT_ACCEPTED_TYPES)[number] {
  return sourceMime === "image/jpeg" ? "image/jpeg" : "image/png";
}

function fileExtension(mime: string) {
  return mime === "image/jpeg" ? "jpg" : mime === "image/png" ? "png" : "webp";
}

async function makeProcessedFile(blob: Blob, source: File, width: number, height: number): Promise<PortraitProcessingResult> {
  const signature = detectPortraitMime(new Uint8Array(await blob.slice(0, 12).arrayBuffer()));
  if (!signature || !PORTRAIT_ACCEPTED_TYPES.includes(signature as (typeof PORTRAIT_ACCEPTED_TYPES)[number])) {
    return { ok: false, error: "O conteúdo processado não corresponde a JPEG, PNG ou WebP." };
  }
  const outputType = signature;
  if (blob.type && blob.type.toLowerCase() !== signature) {
    return { ok: false, error: "O formato processado não corresponde ao conteúdo da imagem." };
  }
  const sizeError = validatePortraitUpload(outputType, blob.size);
  if (sizeError) return { ok: false, error: "Não foi possível reduzir a imagem para 5 MB. Escolha uma imagem menos detalhada." };

  const baseName = source.name.replace(/\.[^.]+$/, "") || "retrato";
  const file = new File([blob], `${baseName}.${fileExtension(outputType)}`, {
    type: outputType,
    lastModified: source.lastModified,
  });
  return { ok: true, image: { file, contentType: outputType as ProcessedPortraitImage["contentType"], width, height, originalSize: source.size } };
}

export async function processPortraitImage(file: File): Promise<PortraitProcessingResult> {
  if (!(file instanceof File)) return { ok: false, error: "O arquivo selecionado não é uma imagem válida." };
  if (!Number.isFinite(file.size) || file.size < 0) return { ok: false, error: "Tamanho de arquivo inválido." };
  if (file.size > PORTRAIT_INPUT_MAX_SIZE_BYTES) {
    return { ok: false, error: "A imagem selecionada excede 20 MB. Escolha um arquivo menor." };
  }

  try {
    const signature = detectPortraitMime(new Uint8Array(await file.slice(0, 12).arrayBuffer()));
    if (!signature) return { ok: false, error: "Formato não aceito. Use JPEG, PNG ou WebP." };
    if (file.type && file.type !== signature) return { ok: false, error: "O tipo declarado não corresponde ao conteúdo da imagem." };

    const decoded = await decodeImage(file);
    try {
      if (!Number.isFinite(decoded.width) || !Number.isFinite(decoded.height) || decoded.width < 1 || decoded.height < 1) {
        return { ok: false, error: "Não foi possível identificar as dimensões da imagem." };
      }

      let dimensions = initialDimensions(decoded.width, decoded.height);
      const wasResized = dimensions.width !== decoded.width || dimensions.height !== decoded.height;
      const preferredCanvas = document.createElement("canvas");
      preferredCanvas.width = dimensions.width;
      preferredCanvas.height = dimensions.height;
      const preferredContext = preferredCanvas.getContext("2d", { alpha: true });
      if (!preferredContext) return { ok: false, error: "O navegador não conseguiu preparar a imagem para envio." };
      preferredContext.drawImage(decoded.source, 0, 0, dimensions.width, dimensions.height);

      const preferredBlob = await encodeCanvas(preferredCanvas, "image/webp", 0.9);
      const webpSupported = preferredBlob?.type.toLowerCase() === "image/webp";
      const outputMime = webpSupported ? "image/webp" : fallbackMime(signature);

      // Some browsers silently return PNG for an unsupported WebP encoder. If the
      // original is already within all limits, keep it rather than inflate it.
      if (!webpSupported && !wasResized && file.size <= PORTRAIT_MAX_SIZE_BYTES) {
        return await makeProcessedFile(file, file, decoded.width, decoded.height);
      }

      const currentBlob = webpSupported ? preferredBlob : await encodeCanvas(preferredCanvas, outputMime, OUTPUT_QUALITIES[0]);
      if (currentBlob) {
        const first = await makeProcessedFile(currentBlob, file, dimensions.width, dimensions.height);
        if (first.ok) return first;
      }

      for (let dimensionAttempt = 0; dimensionAttempt < 12; dimensionAttempt += 1) {
        const canvas = dimensionAttempt === 0 ? preferredCanvas : document.createElement("canvas");
        if (dimensionAttempt > 0) {
          dimensions = reduceDimensions(dimensions.width, dimensions.height);
          if (Math.max(dimensions.width, dimensions.height) < MINIMUM_MAX_DIMENSION) break;
          canvas.width = dimensions.width;
          canvas.height = dimensions.height;
          const context = canvas.getContext("2d", { alpha: true });
          if (!context) return { ok: false, error: "O navegador não conseguiu preparar a imagem para envio." };
          context.drawImage(decoded.source, 0, 0, dimensions.width, dimensions.height);
        }

        const qualities = outputMime === "image/png" ? [undefined] : OUTPUT_QUALITIES.slice(1);
        for (const quality of qualities) {
          const blob = dimensionAttempt === 0 && quality === OUTPUT_QUALITIES[0]
            ? preferredBlob
            : await encodeCanvas(canvas, outputMime, quality);
          if (!blob) continue;
          const processed = await makeProcessedFile(blob, file, dimensions.width, dimensions.height);
          if (processed.ok) return processed;
        }
      }

      return { ok: false, error: "Não foi possível reduzir a imagem para 5 MB mantendo uma qualidade adequada. Escolha uma imagem menor ou menos detalhada." };
    } finally {
      decoded.close();
    }
  } catch {
    return { ok: false, error: "Falha ao processar a imagem no navegador. Tente outro arquivo ou formato." };
  }
}
