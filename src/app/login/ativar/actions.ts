"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  buildAccountActivationMetadata,
  hasRecentAccountActivationVerification,
  readAccountActivationStatus,
} from "@/lib/auth/account-activation";
import { logAuthDiagnostic } from "@/lib/auth/auth-diagnostics";
import { getCurrentProfile } from "@/lib/auth/profile";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export type ActivateAccountState = { error: string | null };

export async function activatePlayerAccountAction(
  _previousState: ActivateAccountState,
  formData: FormData,
): Promise<ActivateAccountState> {
  const displayName = String(formData.get("displayName") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const confirmation = String(formData.get("confirmation") ?? "");
  if (!displayName || displayName.length > 120) return { error: "Informe um nome de exibição com até 120 caracteres." };
  if (!password || !confirmation) return { error: "Preencha os dois campos de senha." };
  if (password !== confirmation) return { error: "As senhas não coincidem." };

  const profile = await getCurrentProfile();
  if (!profile || profile.role !== "jogador") {
    logAuthDiagnostic({ stage: "activation-session-profile-validation", flow: "activate-player-account", knownFailure: "account-inconsistency" });
    return { error: "A sessão não corresponde a uma conta de jogador convidada. Abra novamente o link recebido por e-mail." };
  }

  let stage = "activation-auth-user-validation";
  try {
    const admin = createAdminClient();
    const authUser = await admin.auth.admin.getUserById(profile.id);
    if (authUser.error || !authUser.data.user || authUser.data.user.id.toLowerCase() !== profile.id.toLowerCase()) {
      logAuthDiagnostic({ stage, flow: "activate-player-account", error: authUser.error ?? new Error("Auth/profile identity mismatch.") });
      return { error: "A identidade da conta não pôde ser confirmada. Solicite ao mestre um novo link seguro." };
    }
    if (!hasRecentAccountActivationVerification(authUser.data.user.app_metadata)) {
      return { error: "Abra o link de ativação mais recente para validar a identidade antes de configurar a conta." };
    }

    stage = "authenticated-player-profile-validation";
    const supabase = await createClient();
    const ownProfile = await supabase.from("profiles").select("id, role").eq("id", profile.id).maybeSingle();
    if (ownProfile.error || ownProfile.data?.id !== profile.id || ownProfile.data.role !== "jogador") {
      logAuthDiagnostic({ stage, flow: "activate-player-account", error: ownProfile.error ?? new Error("Authenticated profile mismatch.") });
      return { error: "O perfil autenticado não corresponde à conta convidada." };
    }

    stage = "set-initial-password-and-display-name";
    const updated = await supabase.auth.updateUser({ password, data: { display_name: displayName } });
    if (updated.error || updated.data.user?.id.toLowerCase() !== profile.id.toLowerCase()) {
      logAuthDiagnostic({ stage, flow: "activate-player-account", error: updated.error ?? new Error("Updated Auth identity mismatch.") });
      return { error: "Não foi possível concluir a configuração inicial. Solicite um novo link de ativação." };
    }

    stage = "record-activation-completion";
    const marked = await admin.auth.admin.updateUserById(profile.id, {
      app_metadata: buildAccountActivationMetadata(
        authUser.data.user.app_metadata,
        "active",
        new Date().toISOString(),
      ),
    });
    if (marked.error || readAccountActivationStatus(marked.data.user?.app_metadata) !== "active") {
      logAuthDiagnostic({ stage, flow: "activate-player-account", error: marked.error ?? new Error("Activation status was not confirmed.") });
      return { error: "A senha foi configurada, mas o status da ativação não pôde ser confirmado. Reenvie o link e tente novamente." };
    }

    revalidatePath("/jogador");
    revalidatePath("/jogador/personagens");
  } catch (error) {
    logAuthDiagnostic({ stage, flow: "activate-player-account", error });
    return { error: "Não foi possível concluir a ativação da conta. Tente novamente ou solicite um novo link ao mestre." };
  }

  redirect("/jogador");
}
