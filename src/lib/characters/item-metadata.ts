const ITEM_METADATA_MARKER = "__cronicas_character_item_v1";

export type CharacterItemMetadata = { category: string; section: string; details: string };

export function encodeCharacterItemDetails(value: CharacterItemMetadata): string {
  if (!value.category && !value.section) return value.details;
  return JSON.stringify({ [ITEM_METADATA_MARKER]: 1, category: value.category, section: value.section, details: value.details });
}

export function decodeCharacterItemDetails(value: unknown): CharacterItemMetadata {
  const legacy = typeof value === "string" ? value : "";
  if (!legacy.startsWith("{")) return { category: "", section: "", details: legacy };
  try {
    const parsed: unknown = JSON.parse(legacy);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return { category: "", section: "", details: legacy };
    const data = parsed as Record<string, unknown>;
    if (data[ITEM_METADATA_MARKER] !== 1 || typeof data.category !== "string" || typeof data.section !== "string" || typeof data.details !== "string") {
      return { category: "", section: "", details: legacy };
    }
    return { category: data.category, section: data.section, details: data.details };
  } catch {
    return { category: "", section: "", details: legacy };
  }
}
