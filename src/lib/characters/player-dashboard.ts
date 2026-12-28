import "server-only";

import { ETHNIC_GROUP_CATALOG, ETHNICITY_CATALOG, findCatalogEntryByIdOrName, ORIGIN_CATALOG, PROFILE_CATALOG } from "@/data/rpg-catalogs";
import { requireRole } from "@/lib/auth/profile";
import { createClient } from "@/lib/supabase/server";

export type PlayerCharacterCard = {
  id: string;
  name: string;
  signedUrl: string | null;
  ethnicity: string;
  origin: string;
  profile: string;
  level: string;
};

function record(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value) ? value as Record<string, unknown> : {};
}

function text(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function ethnicityLabel(value: string): string {
  const ethnicity = findCatalogEntryByIdOrName(ETHNICITY_CATALOG, value);
  if (ethnicity) {
    const group = ethnicity.groupId ? ETHNIC_GROUP_CATALOG.find((entry) => entry.id === ethnicity.groupId) : undefined;
    return group ? `${group.name} · ${ethnicity.name}` : ethnicity.name;
  }
  return findCatalogEntryByIdOrName(ETHNIC_GROUP_CATALOG, value)?.name ?? value;
}

export async function listLinkedPlayerCharacterCards(): Promise<{ data: PlayerCharacterCard[]; error: boolean }> {
  await requireRole("jogador");
  try {
    const supabase = await createClient();
    const { data: characters, error: characterError } = await supabase
      .from("characters")
      .select("id, name, mechanical_data")
      .eq("character_type", "pj")
      .order("updated_at", { ascending: false });
    if (characterError) return { data: [], error: true };
    if (!characters?.length) return { data: [], error: false };

    const characterIds = characters.map((character) => character.id);
    const { data: playerData, error: playerDataError } = await supabase
      .from("character_player_data")
      .select("character_id, portrait_path")
      .in("character_id", characterIds);
    if (playerDataError) return { data: [], error: true };
    const portraits = new Map((playerData ?? []).map((entry) => [entry.character_id, entry.portrait_path]));

    const cards = await Promise.all(characters.map(async (character) => {
      const mechanics = record(character.mechanical_data);
      const portraitPath = portraits.get(character.id);
      let signedUrl: string | null = null;
      if (portraitPath) {
        const { data } = await supabase.storage.from("character-portraits").createSignedUrl(portraitPath, 60 * 5);
        signedUrl = data?.signedUrl ?? null;
      }
      const ethnicityValue = text(mechanics.ethnicity);
      const originValue = text(mechanics.origin);
      const profileValue = text(mechanics.profile);
      return {
        id: character.id,
        name: character.name || "Personagem sem nome",
        signedUrl,
        ethnicity: ethnicityLabel(ethnicityValue),
        origin: findCatalogEntryByIdOrName(ORIGIN_CATALOG, originValue)?.name ?? originValue,
        profile: findCatalogEntryByIdOrName(PROFILE_CATALOG, profileValue)?.name ?? profileValue,
        level: text(mechanics.level),
      };
    }));
    return { data: cards, error: false };
  } catch {
    return { data: [], error: true };
  }
}
