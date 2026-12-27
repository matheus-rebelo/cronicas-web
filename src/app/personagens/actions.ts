"use server";

import { revalidatePath } from "next/cache";
import { requireProfile } from "@/lib/auth/profile";
import { parseCharacterId } from "@/lib/validation/characters";
import { createClient } from "@/lib/supabase/server";
import type { SaveResult } from "@/types/characters";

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

    if (updated.error) return { ok: false, error: "Não foi possível atualizar o retrato autorizado." };
    if (updated.data) {
      revalidatePath(`/mestre/personagens/${id}`);
      revalidatePath(`/jogador/personagens/${id}`);
      return { ok: true, id };
    }
    if (path === null) return { ok: true, id };

    const inserted = await supabase.from("character_player_data").insert({ character_id: id, portrait_path: path });
    if (inserted.error) return { ok: false, error: "Não foi possível atualizar o retrato autorizado." };
    revalidatePath(`/mestre/personagens/${id}`);
    revalidatePath(`/jogador/personagens/${id}`);
    return { ok: true, id };
  } catch {
    return { ok: false, error: "Não foi possível atualizar o retrato." };
  }
}
