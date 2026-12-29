export const PORTRAIT_MAX_SIZE_BYTES = 5 * 1024 * 1024;
export const PORTRAIT_INPUT_MAX_SIZE_BYTES = 20 * 1024 * 1024;
export const PORTRAIT_MAX_DIMENSION = 2048;
export const PORTRAIT_ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

export function detectPortraitMime(bytes: Uint8Array): string | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 &&
    bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a
  ) return "image/png";
  if (bytes.length >= 12) {
    const header = new TextDecoder().decode(bytes.slice(0, 4));
    const format = new TextDecoder().decode(bytes.slice(8, 12));
    if (header === "RIFF" && format === "WEBP") return "image/webp";
  }
  return null;
}

export function validatePortraitUpload(fileType: string, fileSize: number): string | null {
  if (!PORTRAIT_ACCEPTED_TYPES.includes(fileType as (typeof PORTRAIT_ACCEPTED_TYPES)[number])) {
    return "Formato não aceito. Use JPEG, PNG ou WebP.";
  }
  if (!Number.isFinite(fileSize) || fileSize < 0) return "Tamanho de arquivo inválido.";
  if (fileSize > PORTRAIT_MAX_SIZE_BYTES) return "A imagem excede o limite de 5 MB.";
  return null;
}
