"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth/profile";
import { getCharacterEditorData } from "@/lib/characters/queries";
import { parseCharacterId, parseMasterCharacterInput } from "@/lib/validation/characters";
import { createClient } from "@/lib/supabase/server";
import { encodeCharacterItemDetails } from "@/lib/characters/item-metadata";
import type { CharacterEditorValue, SaveResult } from "@/types/characters";

function toRpcPlayerData(value: CharacterEditorValue["playerData"]) {
  return {
    appearance: value.appearance,
    history: value.history,
    personality: value.personality,
    motivations: value.motivations,
    objectives: value.objectives,
    beliefs: value.beliefs,
    principles: value.principles,
    realm_origin: value.realmOrigin,
    personal_notes: value.personalNotes,
    pv: value.resources.pv,
    pv_max: value.resources.pvMax,
    pe: value.resources.pe,
    pe_max: value.resources.peMax,
    pm: value.resources.pm,
    pm_max: value.resources.pmMax,
    moral: value.resources.moral,
    copper: value.resources.copper,
    silver: value.resources.silver,
    gold: value.resources.gold,
    modifiers: value.resources.modifiers,
  };
}

function toRpcItems(value: CharacterEditorValue["items"]) {
  return value.map((item) => ({
    item_name: item.itemName,
    details: encodeCharacterItemDetails(item),
    quantity: item.quantity,
    is_equipped: item.isEquipped,
    durability_current: item.durabilityCurrent,
    durability_max: item.durabilityMax,
  }));
}

function toRpcConditions(value: CharacterEditorValue["conditions"]) {
  return value.map((condition) => ({
    condition_name: condition.conditionName,
    intensity: condition.intensity,
    details: condition.details,
  }));
}

function toRpcCharacter(value: CharacterEditorValue) {
  return {
    player_id: value.playerId || null,
    character_type: value.characterType,
    status: value.status,
    name: value.name,
    age: value.age,
    mechanical_data: {
      ...value.mechanics.legacyExtra,
      attributes: value.mechanics.attributes,
      skills: value.mechanics.legacySkills,
      specializations: value.mechanics.legacySpecializations,
      originSkillOptions: value.mechanics.originSkillOptions,
      originSkills: value.mechanics.originSkills,
      learningSkills: value.mechanics.learningSkills,
      additionalSkills: value.mechanics.additionalSkills,
      ethnicity: value.mechanics.ethnicity,
      ethnicTalent: value.mechanics.ethnicTalent,
      ethnicChoices: value.mechanics.ethnicChoices,
      origin: value.mechanics.origin,
      profile: value.mechanics.profile,
      profileAbility: value.mechanics.profileAbility,
      trainingTracks: value.mechanics.legacyTrainingTracks,
      trainingTrackSelections: value.mechanics.trainingTrackSelections,
      trainingAbilities: value.mechanics.trainingAbilities,
      languages: value.mechanics.languages,
      talentSelections: value.mechanics.talentSelections,
      talents: value.mechanics.legacyTalents,
      abilities: value.mechanics.legacyAbilities,
      level: value.mechanics.level,
      derived: {
        natural_defense: value.mechanics.derived.naturalDefense,
        displacement: value.mechanics.derived.displacement,
        action_dice: value.mechanics.derived.actionDice,
      },
    },
  };
}

export async function saveMasterCharacter(input: unknown): Promise<SaveResult> {
  await requireRole("mestre");
  const parsed = parseMasterCharacterInput(input);
  if (!parsed.ok) return { ok: false, error: parsed.error };

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.rpc("save_character_bundle", {
      p_character_id: parsed.value.id,
      p_character: toRpcCharacter(parsed.value),
      p_player_data: toRpcPlayerData(parsed.value.playerData),
      p_items: toRpcItems(parsed.value.items),
      p_conditions: toRpcConditions(parsed.value.conditions),
      p_gm_notes: parsed.value.gmNotes,
    });

    if (error || typeof data !== "string") {
      return { ok: false, error: "Não foi possível salvar a ficha. Verifique os dados e tente novamente." };
    }

    revalidatePath("/mestre/personagens");
    revalidatePath("/mestre/npcs");
    revalidatePath(`/mestre/personagens/${data}`);
    return { ok: true, id: data };
  } catch {
    return { ok: false, error: "Não foi possível salvar a ficha. Tente novamente." };
  }
}

export async function duplicateMasterCharacter(inputId: unknown): Promise<SaveResult> {
  await requireRole("mestre");
  const id = parseCharacterId(inputId);
  if (!id) return { ok: false, error: "Identificador de ficha inválido." };
  const loaded = await getCharacterEditorData(id, "mestre");
  if (loaded.error || !loaded.data) return { ok: false, error: "Não foi possível carregar a ficha para duplicação." };

  return saveMasterCharacter({ ...loaded.data, id: null, playerId: "", status: "rascunho" });
}

export async function archiveMasterCharacter(inputId: unknown): Promise<SaveResult> {
  return setCharacterStatus(inputId, "arquivado");
}

export async function restoreMasterCharacter(inputId: unknown): Promise<SaveResult> {
  return setCharacterStatus(inputId, "ativo");
}

async function setCharacterStatus(inputId: unknown, status: "ativo" | "arquivado"): Promise<SaveResult> {
  await requireRole("mestre");
  const id = parseCharacterId(inputId);
  if (!id) return { ok: false, error: "Identificador de ficha inválido." };

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("characters")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select("id")
      .maybeSingle();
    if (error || !data) return { ok: false, error: "Não foi possível atualizar o estado da ficha." };
    revalidatePath("/mestre/personagens");
    revalidatePath("/mestre/npcs");
    revalidatePath(`/mestre/personagens/${id}`);
    return { ok: true, id };
  } catch {
    return { ok: false, error: "Não foi possível atualizar o estado da ficha." };
  }
}

export async function deleteMasterCharacter(input: { id: unknown; confirmation: unknown }): Promise<SaveResult> {
  await requireRole("mestre");
  const id = parseCharacterId(input?.id);
  if (!id) return { ok: false, error: "Identificador de ficha inválido." };
  if (input?.confirmation !== "EXCLUIR") {
    return { ok: false, error: "Confirme a exclusão da ficha." };
  }

  try {
    const supabase = await createClient();
    const portrait = await supabase
      .from("character_player_data")
      .select("portrait_path")
      .eq("character_id", id)
      .maybeSingle();
    if (portrait.error) return { ok: false, error: "Não foi possível verificar o retrato da ficha; a exclusão foi cancelada." };

    if (portrait.data?.portrait_path) {
      const { error: storageError } = await supabase.storage
        .from("character-portraits")
        .remove([portrait.data.portrait_path]);
      if (storageError) return { ok: false, error: "Não foi possível remover o retrato; a ficha foi mantida." };

      const { error: clearPathError } = await supabase
        .from("character_player_data")
        .update({ portrait_path: null })
        .eq("character_id", id);
      if (clearPathError) {
        return { ok: false, error: "O arquivo foi removido, mas a ficha foi mantida. Tente a exclusão novamente." };
      }
    }

    const { data, error } = await supabase
      .from("characters")
      .delete()
      .eq("id", id)
      .select("id")
      .maybeSingle();
    if (error || !data) return { ok: false, error: "Não foi possível excluir a ficha." };
    revalidatePath("/mestre/personagens");
    revalidatePath("/mestre/npcs");
    return { ok: true, id };
  } catch {
    return { ok: false, error: "Não foi possível excluir a ficha." };
  }
}
