"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth/profile";
import { logAuthDiagnostic } from "@/lib/auth/auth-diagnostics";
import { parseCharacterId, parsePlayerCharacterInput } from "@/lib/validation/characters";
import { createClient } from "@/lib/supabase/server";
import { encodeCharacterItemDetails } from "@/lib/characters/item-metadata";
import type { SaveResult } from "@/types/characters";

export async function savePlayerCharacter(input: unknown): Promise<SaveResult> {
  const profile = await requireRole("jogador");
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    return { ok: false, error: "Dados da ficha inválidos." };
  }
  const record = input as Record<string, unknown>;
  const id = parseCharacterId(record.id);
  if (!id) return { ok: false, error: "Identificador de ficha inválido." };
  const parsed = parsePlayerCharacterInput(record.data);
  if (!parsed.ok) return { ok: false, error: parsed.error };

  let stage = "player-client-initialization";
  try {
    const supabase = await createClient();
    stage = "linked-pj-ownership-check";
    const character = await supabase
      .from("characters")
      .select("id, character_type, player_id")
      .eq("id", id)
      .maybeSingle();
    if (character.error) {
      logAuthDiagnostic({ stage, flow: "save-player-character", error: character.error });
      return { ok: false, error: "Não foi possível confirmar o acesso à ficha. Atualize a página e tente novamente." };
    }
    if (!character.data || character.data.character_type !== "pj" || character.data.player_id !== profile.id) {
      logAuthDiagnostic({ stage, flow: "save-player-character", knownFailure: "account-inconsistency" });
      return { ok: false, error: "Esta ficha não está mais vinculada à sua conta." };
    }

    stage = "load-protected-player-values";
    const current = await supabase
      .from("character_player_data")
      .select("realm_origin, moral_current, modifiers, pv_max, pe_max, pm_max")
      .eq("character_id", id)
      .maybeSingle();
    if (current.error) {
      logAuthDiagnostic({ stage, flow: "save-player-character", error: current.error });
      return { ok: false, error: "Não foi possível carregar os campos protegidos da ficha." };
    }

    const playerData = parsed.value.playerData;
    stage = "save-player-bundle-rpc";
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
        // These fields are read-only to players. Preserve authoritative values
        // from the database rather than trusting submitted form state.
        realm_origin: current.data?.realm_origin ?? "",
        personal_notes: playerData.personalNotes,
        pv: playerData.resources.pv,
        pv_max: current.data?.pv_max ?? "",
        pe: playerData.resources.pe,
        pe_max: current.data?.pe_max ?? "",
        pm: playerData.resources.pm,
        pm_max: current.data?.pm_max ?? "",
        moral: current.data?.moral_current ?? "",
        copper: playerData.resources.copper,
        silver: playerData.resources.silver,
        gold: playerData.resources.gold,
        modifiers: current.data?.modifiers ?? "",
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

    if (error) {
      logAuthDiagnostic({ stage, flow: "save-player-character", error });
      return { ok: false, error: "Não foi possível salvar as alterações autorizadas. Atualize a página e tente novamente." };
    }
    if (typeof data !== "string" || data.toLowerCase() !== id.toLowerCase()) {
      logAuthDiagnostic({ stage: "rpc-result-identity-check", flow: "save-player-character", knownFailure: "account-inconsistency" });
      return { ok: false, error: "O serviço não confirmou a identidade da ficha salva." };
    }

    revalidatePath("/jogador/personagens");
    revalidatePath("/jogador");
    revalidatePath(`/jogador/personagens/${id}`);
    revalidatePath("/mestre");
    revalidatePath("/mestre/personagens");
    revalidatePath(`/mestre/personagens/${id}`);
    return { ok: true, id };
  } catch (error) {
    logAuthDiagnostic({ stage, flow: "save-player-character", error });
    return { ok: false, error: "Não foi possível salvar as alterações autorizadas." };
  }
}
