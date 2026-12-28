"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth/profile";
import { playerInviteRedirect, validatePlayerInvite } from "@/lib/auth/player-management";
import { parseCharacterId } from "@/lib/validation/characters";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseEnvironment } from "@/lib/supabase/env";

export type InvitePlayerActionState = { message: string | null; error: string | null };
export type PlayerManagementActionResult = { message: string | null; error: string | null };

function invalidatePlayerViews(characterId?: string) {
  revalidatePath("/mestre");
  revalidatePath("/mestre/jogadores");
  revalidatePath("/mestre/personagens");
  revalidatePath("/mestre/npcs");
  revalidatePath("/jogador");
  revalidatePath("/jogador/personagens");
  if (characterId) {
    revalidatePath(`/mestre/personagens/${characterId}`);
    revalidatePath(`/jogador/personagens/${characterId}`);
  }
}

export async function invitePlayerAction(
  _previousState: InvitePlayerActionState,
  formData: FormData,
): Promise<InvitePlayerActionState> {
  await requireRole("mestre");
  const validated = validatePlayerInvite(formData.get("email"), formData.get("displayName"));
  if (!validated.ok) return { message: null, error: validated.error };

  try {
    const { siteUrl } = getSupabaseEnvironment();
    if (!siteUrl) return { message: null, error: "Configure a URL do site antes de enviar convites." };
    const admin = createAdminClient();
    const { error } = await admin.auth.admin.inviteUserByEmail(validated.value.email, {
      redirectTo: playerInviteRedirect(siteUrl),
      data: validated.value.displayName ? { display_name: validated.value.displayName } : {},
    });
    if (error) return { message: null, error: "Não foi possível enviar o convite. Verifique a configuração de e-mail e se essa conta já existe." };

    revalidatePath("/mestre/jogadores");
    revalidatePath("/mestre");
    return { message: "Convite enviado. A conta recebe o papel padrão de jogador ao ser criada.", error: null };
  } catch {
    return { message: null, error: "O serviço de administração do Supabase não está configurado ou está indisponível." };
  }
}

export async function assignCharacterToPlayerAction(input: unknown): Promise<PlayerManagementActionResult> {
  await requireRole("mestre");
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    return { message: null, error: "Dados de vínculo inválidos." };
  }
  const record = input as Record<string, unknown>;
  const characterId = parseCharacterId(record.characterId);
  if (!characterId) return { message: null, error: "Identificador de personagem inválido." };

  const playerId = record.playerId === null || record.playerId === "" ? null : parseCharacterId(record.playerId);
  if (record.playerId !== null && record.playerId !== "" && !playerId) return { message: null, error: "Identificador de jogador inválido." };

  try {
    const supabase = await createClient();
    if (playerId) {
      const profile = await supabase.from("profiles").select("id, role").eq("id", playerId).maybeSingle();
      if (profile.error || profile.data?.role !== "jogador") return { message: null, error: "A conta selecionada não é um perfil de jogador disponível." };
    }

    const updated = await supabase
      .from("characters")
      .update({ player_id: playerId, updated_at: new Date().toISOString() })
      .eq("id", characterId)
      .eq("character_type", "pj")
      .select("id")
      .maybeSingle();
    if (updated.error || !updated.data) return { message: null, error: "Não foi possível atualizar o vínculo deste PJ." };

    invalidatePlayerViews(characterId);
    return { message: playerId ? "Vínculo do PJ atualizado." : "PJ desvinculado. A ficha e os demais dados foram preservados.", error: null };
  } catch {
    return { message: null, error: "Não foi possível atualizar o vínculo. Tente novamente." };
  }
}

export async function revokePlayerAccessAction(inputPlayerId: unknown): Promise<PlayerManagementActionResult> {
  const master = await requireRole("mestre");
  const playerId = parseCharacterId(inputPlayerId);
  if (!playerId) return { message: null, error: "Identificador de jogador inválido." };
  if (playerId === master.id) return { message: null, error: "A conta do mestre não pode ser revogada como jogador." };

  try {
    const admin = createAdminClient();
    const profile = await admin.from("profiles").select("id, role").eq("id", playerId).maybeSingle();
    if (profile.error || profile.data?.role !== "jogador") return { message: null, error: "Perfil de jogador não encontrado." };

    const { error } = await admin.auth.admin.deleteUser(playerId);
    if (error) return { message: null, error: "Não foi possível revogar o acesso desta conta." };

    invalidatePlayerViews();
    return { message: "Acesso revogado. Os PJs foram desvinculados; fichas e dados relacionados foram preservados.", error: null };
  } catch {
    return { message: null, error: "O serviço de administração do Supabase não está configurado ou está indisponível." };
  }
}
