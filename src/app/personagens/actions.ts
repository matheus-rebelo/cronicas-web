"use server";

import { revalidatePath } from "next/cache";
import { requireProfile } from "@/lib/auth/profile";
import { parseCharacterId } from "@/lib/validation/characters";
import { createClient } from "@/lib/supabase/server";
import type { SaveResult } from "@/types/characters";

export type PortraitAccessResult = { ok: true; profileId: string } | { ok: false; error: string };

export async function checkCharacterPortraitAccess(inputId: unknown): Promise<PortraitAccessResult> {
  const profile = await requireProfile();
  const id = parseCharacterId(inputId);
  if (!id) return { ok: false, error: "Identificador de ficha inválido." };

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("characters")
      .select("id, character_type, player_id")
      .eq("id", id)
      .maybeSingle();
    if (error) {
      if (process.env.NODE_ENV === "development") {
        console.error("Portrait access query failed", { code: error.code, message: error.message, profileRole: profile.role });
      }
      return { ok: false, error: "A ficha não existe ou não está disponível para esta conta." };
    }
    if (!data) {
      if (process.env.NODE_ENV === "development") {
        console.warn("Portrait access denied or character missing", { profileRole: profile.role });
      }
      return { ok: false, error: "A ficha não existe ou não está disponível para esta conta." };
    }
    if (profile.role === "jogador" && (data.character_type !== "pj" || data.player_id !== profile.id)) {
      return { ok: false, error: "A ficha não está vinculada à sua conta." };
    }
    return { ok: true, profileId: profile.id };
  } catch {
    return { ok: false, error: "Não foi possível verificar o acesso à ficha." };
  }
}

export async function saveCharacterPortrait(input: { id: unknown; path: unknown }): Promise<SaveResult> {
  await requireProfile();
  const id = parseCharacterId(input?.id);
  if (!id) return { ok: false, error: "Identificador de ficha inválido." };
  const path = input.path;
  if (path !== null && path !== `${id}/portrait`) {
    return { ok: false, error: "Caminho de retrato inválido." };
  }

  try {
    const supabase = await createClient();
    const updated = await supabase
      .from("character_player_data")
      .update({ portrait_path: path })
      .eq("character_id", id)
      .select("character_id")
      .maybeSingle();

    if (updated.error) {
      if (process.env.NODE_ENV === "development") {
        console.error("Portrait path update failed", { code: updated.error.code, message: updated.error.message });
      }
      return { ok: false, error: "Não foi possível atualizar o retrato autorizado." };
    }
    if (updated.data) {
      revalidatePath(`/mestre/personagens/${id}`);
      revalidatePath(`/jogador/personagens/${id}`);
      return { ok: true, id };
    }
    if (path === null) return { ok: true, id };

    const inserted = await supabase.from("character_player_data").insert({ character_id: id, portrait_path: path });
    if (inserted.error) {
      if (process.env.NODE_ENV === "development") {
        console.error("Portrait path insert failed", { code: inserted.error.code, message: inserted.error.message });
      }
      return { ok: false, error: "Não foi possível atualizar o retrato autorizado." };
    }
    revalidatePath(`/mestre/personagens/${id}`);
    revalidatePath(`/jogador/personagens/${id}`);
    return { ok: true, id };
  } catch {
    return { ok: false, error: "Não foi possível atualizar o retrato." };
  }
}
