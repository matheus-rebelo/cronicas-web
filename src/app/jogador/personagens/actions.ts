"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth/profile";
import { parseCharacterId, parsePlayerCharacterInput } from "@/lib/validation/characters";
import { createClient } from "@/lib/supabase/server";
import { encodeCharacterItemDetails } from "@/lib/characters/item-metadata";
import type { SaveResult } from "@/types/characters";

export async function savePlayerCharacter(input: unknown): Promise<SaveResult> {
  await requireRole("jogador");
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    return { ok: false, error: "Dados da ficha inválidos." };
  }
  const record = input as Record<string, unknown>;
  const id = parseCharacterId(record.id);
  if (!id) return { ok: false, error: "Identificador de ficha inválido." };
  const parsed = parsePlayerCharacterInput(record.data);
  if (!parsed.ok) return { ok: false, error: parsed.error };

  try {
    const supabase = await createClient();
    const playerData = parsed.value.playerData;
    const { data, error } = await supabase.rpc("save_character_bundle", {
      p_character_id: id,
      p_character: null,
      p_player_data: {
        appearance: playerData.appearance,
        history: playerData.history,
        personality: playerData.personality,
        motivations: playerData.motivations,
        objectives: playerData.objectives,
        beliefs: playerData.beliefs,
        principles: playerData.principles,
        realm_origin: playerData.realmOrigin,
        personal_notes: playerData.personalNotes,
        pv: playerData.resources.pv,
        pv_max: playerData.resources.pvMax,
        pe: playerData.resources.pe,
        pe_max: playerData.resources.peMax,
        pm: playerData.resources.pm,
        pm_max: playerData.resources.pmMax,
        moral: playerData.resources.moral,
        copper: playerData.resources.copper,
        silver: playerData.resources.silver,
        gold: playerData.resources.gold,
        modifiers: playerData.resources.modifiers,
      },
      p_items: parsed.value.items.map((item) => ({
        item_name: item.itemName,
        details: encodeCharacterItemDetails(item),
        quantity: item.quantity,
        is_equipped: item.isEquipped,
        durability_current: item.durabilityCurrent,
        durability_max: item.durabilityMax,
      })),
      p_conditions: parsed.value.conditions.map((condition) => ({
        condition_name: condition.conditionName,
        intensity: condition.intensity,
        details: condition.details,
      })),
      p_gm_notes: null,
    });

    if (error || data !== id) return { ok: false, error: "Não foi possível salvar as alterações autorizadas." };
    revalidatePath("/jogador/personagens");
    revalidatePath(`/jogador/personagens/${id}`);
    return { ok: true, id };
  } catch {
    return { ok: false, error: "Não foi possível salvar as alterações autorizadas." };
  }
}
