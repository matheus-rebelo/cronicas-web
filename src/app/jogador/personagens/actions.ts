"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth/profile";
import { logAuthDiagnostic } from "@/lib/auth/auth-diagnostics";
import { parseCharacterId, parsePlayerCharacterInput } from "@/lib/validation/characters";
import { createClient } from "@/lib/supabase/server";
import { toRpcConditions, toRpcItems, toRpcPlayerCharacterUpdate, toRpcPlayerData } from "@/lib/characters/rpc-mappers";
import type { SaveResult } from "@/types/characters";

export async function savePlayerCharacter(input: unknown): Promise<SaveResult> {
  const profile = await requireRole("jogador");
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    return { ok: false, error: "Dados da ficha inválidos." };
  }
  const record = input as Record<string, unknown>;
  const id = parseCharacterId(record.id);
  if (!id) return { ok: false, error: "Identificador de ficha inválido." };
  const parsed = parsePlayerCharacterInput({ ...(typeof record.data === "object" && record.data !== null ? record.data : {}), version: record.version });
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

    const playerData = parsed.value.playerData;
    stage = "save-player-bundle-rpc";
    const { data, error } = await supabase.rpc("save_character_bundle", {
      p_character_id: id,
      p_character: toRpcPlayerCharacterUpdate(parsed.value),
      p_player_data: toRpcPlayerData(playerData),
      p_items: toRpcItems(parsed.value.items),
      p_conditions: toRpcConditions(parsed.value.conditions),
      p_gm_notes: null,
      p_expected_version: parsed.value.version,
    });

    if (error) {
      logAuthDiagnostic({ stage, flow: "save-player-character", error });
      if (error.code === "40001") {
        return { ok: false, conflict: true, error: "Outra sessão alterou esta ficha. Suas alterações locais foram mantidas; recarregue a versão atual antes de editar novamente." };
      }
      return { ok: false, error: "Não foi possível salvar as alterações autorizadas. Atualize a página e tente novamente." };
    }
    const saved = Array.isArray(data) ? data[0] as { character_id?: unknown; version?: unknown } | undefined : undefined;
    if (typeof saved?.character_id !== "string" || saved.character_id.toLowerCase() !== id.toLowerCase() || typeof saved.version !== "number") {
      logAuthDiagnostic({ stage: "rpc-result-identity-check", flow: "save-player-character", knownFailure: "account-inconsistency" });
      return { ok: false, error: "O serviço não confirmou a identidade da ficha salva." };
    }

    revalidatePath("/jogador/personagens");
    revalidatePath("/jogador");
    revalidatePath(`/jogador/personagens/${id}`);
    revalidatePath("/mestre");
    revalidatePath("/mestre/personagens");
    revalidatePath(`/mestre/personagens/${id}`);
    return { ok: true, id, version: saved.version };
  } catch (error) {
    logAuthDiagnostic({ stage, flow: "save-player-character", error });
    return { ok: false, error: "Não foi possível salvar as alterações autorizadas." };
  }
}
