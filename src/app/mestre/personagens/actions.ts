"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth/profile";
import { getCharacterEditorData } from "@/lib/characters/queries";
import { parseCharacterId, parseMasterCharacterInput } from "@/lib/validation/characters";
import { createClient } from "@/lib/supabase/server";
import { toRpcCharacter, toRpcConditions, toRpcItems, toRpcPlayerData } from "@/lib/characters/rpc-mappers";
import type { SaveResult } from "@/types/characters";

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
      p_expected_version: parsed.value.id ? parsed.value.version : 0,
    });

    if (error?.code === "40001") {
      return { ok: false, conflict: true, error: "Outra sessão alterou esta ficha. Suas alterações locais foram mantidas; recarregue a versão atual antes de editar novamente." };
    }
    const saved = Array.isArray(data) ? data[0] as { character_id?: unknown; version?: unknown } | undefined : undefined;
    if (error || typeof saved?.character_id !== "string" || typeof saved.version !== "number") {
      return { ok: false, error: "Não foi possível salvar a ficha. Verifique os dados e tente novamente." };
    }

    revalidatePath("/mestre/personagens");
    revalidatePath("/mestre/npcs");
    revalidatePath(`/mestre/personagens/${saved.character_id}`);
    return { ok: true, id: saved.character_id, version: saved.version };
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

  return saveMasterCharacter({ ...loaded.data, id: null, version: 0, playerId: "", status: "rascunho" });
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
      .select("id, version")
      .maybeSingle();
    if (error || !data) return { ok: false, error: "Não foi possível atualizar o estado da ficha." };
    revalidatePath("/mestre/personagens");
    revalidatePath("/mestre/npcs");
    revalidatePath(`/mestre/personagens/${id}`);
    return { ok: true, id, version: data.version };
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
