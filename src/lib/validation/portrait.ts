export const PORTRAIT_MAX_SIZE_BYTES = 5 * 1024 * 1024;
export const PORTRAIT_ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

export function validatePortraitUpload(fileType: string, fileSize: number): string | null {
  if (!PORTRAIT_ACCEPTED_TYPES.includes(fileType as (typeof PORTRAIT_ACCEPTED_TYPES)[number])) {
    return "Formato não aceito. Use JPEG, PNG ou WebP.";
  }
  if (!Number.isFinite(fileSize) || fileSize < 0) return "Tamanho de arquivo inválido.";
  if (fileSize > PORTRAIT_MAX_SIZE_BYTES) return "A imagem excede o limite de 5 MB.";
  return null;
}
