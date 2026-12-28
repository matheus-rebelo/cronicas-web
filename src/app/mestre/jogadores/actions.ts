"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth/profile";
import {
  accountActivationCallbackUrl,
  buildAccountActivationMetadata,
  readAccountActivationStatus,
} from "@/lib/auth/account-activation";
import { logAuthDiagnostic } from "@/lib/auth/auth-diagnostics";
import { playerInviteRedirect, validatePlayerInvite } from "@/lib/auth/player-management";
import { passwordRecoveryRedirect } from "@/lib/auth/recovery";
import { parseCharacterId } from "@/lib/validation/characters";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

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

async function getPlayerProfileForMaster(playerId: string) {
  const supabase = await createClient();
  const result = await supabase.from("profiles").select("id, role").eq("id", playerId).maybeSingle();
  return { supabase, result };
}

async function markAuthUserActivationStatus(
  admin: ReturnType<typeof createAdminClient>,
  userId: string,
  appMetadata: unknown,
  status: "pending" | "active",
) {
  const metadata = buildAccountActivationMetadata(
    appMetadata,
    status,
    status === "active" ? new Date().toISOString() : undefined,
  );
  return admin.auth.admin.updateUserById(userId, { app_metadata: metadata });
}

export async function invitePlayerAction(
  _previousState: InvitePlayerActionState,
  formData: FormData,
): Promise<InvitePlayerActionState> {
  await requireRole("mestre");
  const validated = validatePlayerInvite(formData.get("email"), formData.get("displayName"));
  if (!validated.ok) return { message: null, error: validated.error };

  let stage = "admin-client-initialization";
  try {
    const admin = createAdminClient();
    stage = "auth-invite-request";
    const invited = await admin.auth.admin.inviteUserByEmail(validated.value.email, {
      redirectTo: playerInviteRedirect(),
      data: validated.value.displayName ? { display_name: validated.value.displayName } : {},
    });
    if (invited.error || !invited.data.user) {
      logAuthDiagnostic({ stage, flow: "invite-player", error: invited.error ?? new Error("Missing invited user response.") });
      return { message: null, error: "Não foi possível enviar o convite. A conta pode já existir; use o fluxo de ativação ou recuperação disponível na lista." };
    }

    stage = "record-invitation-status";
    const activationStatus = await markAuthUserActivationStatus(
      admin,
      invited.data.user.id,
      invited.data.user.app_metadata,
      "pending",
    );
    if (activationStatus.error || readAccountActivationStatus(activationStatus.data.user?.app_metadata) !== "pending") {
      logAuthDiagnostic({ stage, flow: "invite-player", error: activationStatus.error ?? new Error("Pending status was not confirmed.") });
      revalidatePath("/mestre/jogadores");
      return {
        message: "O convite foi enviado, mas o status de ativação não pôde ser confirmado. Verifique a conta na lista antes de reenviar.",
        error: null,
      };
    }

    revalidatePath("/mestre/jogadores");
    revalidatePath("/mestre");
    return { message: "Convite enviado. A conta ficará pendente até concluir a configuração inicial.", error: null };
  } catch (error) {
    logAuthDiagnostic({ stage, flow: "invite-player", error });
    return { message: null, error: "Não foi possível concluir a operação administrativa. Verifique a configuração do Supabase." };
  }
}

export async function updatePlayerDisplayNameAction(input: unknown): Promise<PlayerManagementActionResult> {
  await requireRole("mestre");
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    return { message: null, error: "Dados de nome inválidos." };
  }
  const record = input as Record<string, unknown>;
  const playerId = parseCharacterId(record.playerId)?.toLowerCase();
  const displayName = typeof record.displayName === "string" ? record.displayName.trim() : null;
  if (!playerId) return { message: null, error: "Identificador de jogador inválido." };
  if (displayName === null || displayName.length > 120) return { message: null, error: "O nome deve ter até 120 caracteres." };

  let stage = "master-profile-query";
  try {
    const { result: profile } = await getPlayerProfileForMaster(playerId);
    if (profile.error || profile.data?.role !== "jogador") {
      logAuthDiagnostic({
        stage,
        flow: "player-account-integrity",
        error: profile.error,
        knownFailure: profile.error ? undefined : "account-inconsistency",
      });
      return { message: null, error: "Não foi possível confirmar um perfil de jogador." };
    }

    const admin = createAdminClient();
    stage = "auth-user-lookup";
    const authUser = await admin.auth.admin.getUserById(playerId);
    if (authUser.error || !authUser.data.user) {
      logAuthDiagnostic({ stage, flow: "player-account-integrity", error: authUser.error ?? new Error("Missing Auth user.") });
      return { message: null, error: "A conta Auth não pôde ser confirmada." };
    }

    const oldUserMetadata = typeof authUser.data.user.user_metadata === "object" && authUser.data.user.user_metadata !== null && !Array.isArray(authUser.data.user.user_metadata)
      ? authUser.data.user.user_metadata as Record<string, unknown>
      : {};
    stage = "update-display-name";
    const updated = await admin.auth.admin.updateUserById(playerId, {
      user_metadata: { ...oldUserMetadata, display_name: displayName },
    });
    if (updated.error || updated.data.user?.id.toLowerCase() !== playerId || updated.data.user.user_metadata?.display_name !== displayName) {
      logAuthDiagnostic({ stage, flow: "player-account-integrity", error: updated.error ?? new Error("Display name update was not confirmed.") });
      return { message: null, error: "O nome não pôde ser confirmado como salvo." };
    }

    revalidatePath("/mestre/jogadores");
    revalidatePath("/mestre/personagens");
    revalidatePath("/mestre/personagens/novo");
    return { message: "Nome de exibição atualizado.", error: null };
  } catch (error) {
    logAuthDiagnostic({ stage, flow: "player-account-integrity", error });
    return { message: null, error: "Não foi possível atualizar o nome de exibição." };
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

export async function resendPlayerActivationAction(inputPlayerId: unknown): Promise<PlayerManagementActionResult> {
  await requireRole("mestre");
  const playerId = parseCharacterId(inputPlayerId)?.toLowerCase();
  if (!playerId) return { message: null, error: "Identificador de jogador inválido." };

  let stage = "master-profile-query";
  try {
    const { result: profile } = await getPlayerProfileForMaster(playerId);
    if (profile.error) {
      logAuthDiagnostic({ stage, flow: "resend-player-activation", error: profile.error });
      return { message: null, error: "Não foi possível verificar o perfil. Tente novamente." };
    }
    if (profile.data?.role !== "jogador") {
      logAuthDiagnostic({ stage: "profile-not-player", flow: "player-account-integrity", knownFailure: "account-inconsistency" });
      return { message: null, error: "O perfil de jogador não foi encontrado ou está inconsistente." };
    }

    const admin = createAdminClient();
    stage = "auth-user-lookup";
    const authUser = await admin.auth.admin.getUserById(playerId);
    if (authUser.error || !authUser.data.user) {
      logAuthDiagnostic({ stage, flow: "resend-player-activation", error: authUser.error ?? new Error("Missing Auth user.") });
      return { message: null, error: "O perfil existe, mas a conta Auth não pôde ser confirmada. Verifique a inconsistência antes de continuar." };
    }
    if (readAccountActivationStatus(authUser.data.user.app_metadata) === "active") {
      return { message: null, error: "Esta conta já está ativa. Use o envio de recuperação de senha." };
    }
    if (!authUser.data.user.email) {
      logAuthDiagnostic({ stage: "auth-user-without-email", flow: "player-account-integrity", knownFailure: "account-inconsistency" });
      return { message: null, error: "A conta não possui e-mail disponível e precisa de revisão administrativa." };
    }

    stage = "mark-activation-pending";
    const marked = await markAuthUserActivationStatus(admin, playerId, authUser.data.user.app_metadata, "pending");
    if (marked.error || readAccountActivationStatus(marked.data.user?.app_metadata) !== "pending") {
      logAuthDiagnostic({ stage, flow: "resend-player-activation", error: marked.error ?? new Error("Pending status was not confirmed.") });
      return { message: null, error: "Não foi possível preparar a ativação desta conta." };
    }

    stage = "send-activation-recovery-link";
    const sent = await admin.auth.resetPasswordForEmail(authUser.data.user.email, {
      redirectTo: accountActivationCallbackUrl(),
    });
    if (sent.error) {
      logAuthDiagnostic({ stage, flow: "resend-player-activation", error: sent.error });
      return { message: null, error: "Não foi possível enviar um novo link de ativação. A conta permanece pendente." };
    }

    revalidatePath("/mestre/jogadores");
    return { message: "Novo link seguro de ativação enviado. O jogador poderá definir o nome e a senha sem recriar a conta.", error: null };
  } catch (error) {
    logAuthDiagnostic({ stage, flow: "resend-player-activation", error });
    return { message: null, error: "Não foi possível concluir a operação administrativa." };
  }
}

export async function sendPlayerPasswordRecoveryAction(inputPlayerId: unknown): Promise<PlayerManagementActionResult> {
  await requireRole("mestre");
  const playerId = parseCharacterId(inputPlayerId)?.toLowerCase();
  if (!playerId) return { message: null, error: "Identificador de jogador inválido." };

  let stage = "master-profile-query";
  try {
    const { result: profile } = await getPlayerProfileForMaster(playerId);
    if (profile.error || profile.data?.role !== "jogador") {
      logAuthDiagnostic({
        stage,
        flow: "player-account-integrity",
        error: profile.error,
        knownFailure: profile.error ? undefined : "account-inconsistency",
      });
      return { message: null, error: "Não foi possível confirmar um perfil de jogador ativo." };
    }

    const admin = createAdminClient();
    stage = "auth-user-lookup";
    const authUser = await admin.auth.admin.getUserById(playerId);
    if (authUser.error || !authUser.data.user?.email) {
      logAuthDiagnostic({ stage, flow: "send-player-recovery", error: authUser.error ?? new Error("Missing Auth user or email.") });
      return { message: null, error: "A conta Auth não possui um e-mail verificável." };
    }
    if (readAccountActivationStatus(authUser.data.user.app_metadata) !== "active") {
      logAuthDiagnostic({ stage: "recovery-request-account-status", flow: "player-account-integrity", knownFailure: "account-inconsistency" });
      return { message: null, error: "Esta conta ainda não concluiu a ativação. Envie um link de ativação." };
    }

    stage = "send-password-recovery-link";
    const sent = await admin.auth.resetPasswordForEmail(authUser.data.user.email, {
      redirectTo: passwordRecoveryRedirect(),
    });
    if (sent.error) {
      logAuthDiagnostic({ stage, flow: "send-player-recovery", error: sent.error });
      return { message: null, error: "Não foi possível enviar a recuperação de senha." };
    }

    return { message: "Instruções de recuperação enviadas, se a conta for elegível.", error: null };
  } catch (error) {
    logAuthDiagnostic({ stage, flow: "send-player-recovery", error });
    return { message: null, error: "Não foi possível concluir a operação administrativa." };
  }
}

export async function revokePlayerAccessAction(inputPlayerId: unknown): Promise<PlayerManagementActionResult> {
  const master = await requireRole("mestre");
  const playerId = parseCharacterId(inputPlayerId)?.toLowerCase();
  if (!playerId) return { message: null, error: "Identificador de jogador inválido." };
  if (playerId === master.id.toLowerCase()) return { message: null, error: "A conta do mestre não pode ser revogada como jogador." };

  let stage = "master-profile-query";
  try {
    // Use the signed-in master client for profiles. The service-role key is
    // intentionally not granted table privileges by the existing schema.
    const { result: profile } = await getPlayerProfileForMaster(playerId);
    if (profile.error) {
      logAuthDiagnostic({ stage, flow: "revoke-player-access", error: profile.error });
      return { message: null, error: "Não foi possível verificar o perfil antes da revogação." };
    }
    if (!profile.data) {
      logAuthDiagnostic({ stage: "profile-not-found", flow: "player-account-integrity", knownFailure: "account-inconsistency" });
      return { message: null, error: "O perfil não existe ou está inconsistente; nenhum acesso foi removido." };
    }
    if (profile.data.role !== "jogador") {
      return { message: null, error: "Esta operação só pode revogar uma conta com perfil de jogador." };
    }

    const admin = createAdminClient();
    stage = "auth-user-preflight";
    const currentAuthUser = await admin.auth.admin.getUserById(playerId);
    if (currentAuthUser.error || !currentAuthUser.data.user) {
      logAuthDiagnostic({ stage, flow: "player-account-integrity", error: currentAuthUser.error ?? new Error("Missing Auth user.") });
      return { message: null, error: "O perfil existe, mas a conta Auth não foi localizada. Nenhuma revogação foi confirmada." };
    }

    stage = "auth-user-delete";
    const { error: deleteError } = await admin.auth.admin.deleteUser(playerId);
    if (deleteError) {
      logAuthDiagnostic({ stage, flow: "revoke-player-access", error: deleteError });
      return { message: null, error: "O Supabase Auth não confirmou a remoção da conta." };
    }

    stage = "auth-user-delete-confirmation";
    const confirmation = await admin.auth.admin.getUserById(playerId);
    if (!confirmation.error || confirmation.error.code !== "user_not_found") {
      logAuthDiagnostic({
        stage,
        flow: "revoke-player-access",
        error: confirmation.error ?? new Error("Auth user still exists after delete request."),
      });
      invalidatePlayerViews();
      return { message: null, error: "A remoção foi solicitada, mas o resultado não pôde ser confirmado. Atualize a lista antes de tentar novamente." };
    }

    invalidatePlayerViews();
    return { message: "Acesso revogado. A conta Auth foi removida, os personagens foram desvinculados e suas fichas/dados foram preservados.", error: null };
  } catch (error) {
    logAuthDiagnostic({ stage, flow: "revoke-player-access", error });
    return { message: null, error: "Não foi possível concluir a revogação. Nenhum sucesso foi informado sem confirmação." };
  }
}
