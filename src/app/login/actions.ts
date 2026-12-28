"use server";

import { redirect } from "next/navigation";
import { dashboardForRole, getCurrentProfile, type UserRole } from "@/lib/auth/profile";
import { getSupabaseEnvironment } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { logAuthDiagnostic } from "@/lib/auth/auth-diagnostics";
import { normalizeRecoveryEmail, passwordRecoveryRedirect } from "@/lib/auth/recovery";

export type LoginActionState = {
  error: string | null;
};

export async function signInAction(
  _previousState: LoginActionState,
  formData: FormData,
): Promise<LoginActionState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: "Informe o e-mail e a senha." };
  }

  let role: UserRole | null = null;

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { error: "Não foi possível entrar com essas credenciais." };

    const profile = await getCurrentProfile();
    if (!profile) {
      await supabase.auth.signOut();
      return { error: "A conta ainda não possui um perfil autorizado. Contate o mestre." };
    }

    role = profile.role;
  } catch {
    return { error: "O serviço de autenticação está indisponível ou não configurado." };
  }

  redirect(dashboardForRole(role));
}

export type RecoveryActionState = {
  message: string | null;
  error: string | null;
};

export async function requestPasswordResetAction(
  _previousState: RecoveryActionState,
  formData: FormData,
): Promise<RecoveryActionState> {
  const normalizedEmail = normalizeRecoveryEmail(formData.get("email"));
  if (!normalizedEmail.ok) {
    logAuthDiagnostic({ stage: "input-validation", flow: "password-recovery", knownFailure: "invalid-parameters" });
    return { message: null, error: normalizedEmail.reason === "missing" ? "Informe o e-mail da conta." : "Informe um endereço de e-mail válido." };
  }

  let stage = "environment-validation";
  try {
    const { siteUrl } = getSupabaseEnvironment();
    if (!siteUrl) {
      logAuthDiagnostic({ stage: "missing-site-url", flow: "password-recovery", knownFailure: "configuration" });
      return { message: null, error: "A URL pública do site não está configurada." };
    }
    const redirectTo = passwordRecoveryRedirect(siteUrl);
    stage = "supabase-client-initialization";
    const supabase = await createClient();
    stage = "auth-recover-request";
    const { error } = await supabase.auth.resetPasswordForEmail(normalizedEmail.email, { redirectTo });

    if (error) {
      logAuthDiagnostic({ stage, flow: "password-recovery", error });
      return { message: null, error: "Não foi possível solicitar a recuperação agora. Tente novamente." };
    }

    return {
      message: "Se houver uma conta elegível, as instruções de recuperação serão enviadas.",
      error: null,
    };
  } catch (error) {
    logAuthDiagnostic({
      stage,
      flow: "password-recovery",
      error,
      knownFailure: stage === "environment-validation" ? "configuration" : undefined,
    });
    return { message: null, error: "O serviço de autenticação está indisponível ou não configurado." };
  }
}

export type PasswordActionState = {
  error: string | null;
};

export async function updatePasswordAction(
  _previousState: PasswordActionState,
  formData: FormData,
): Promise<PasswordActionState> {
  const password = String(formData.get("password") ?? "");
  const confirmation = String(formData.get("confirmation") ?? "");

  if (!password || !confirmation) return { error: "Preencha os dois campos de senha." };
  if (password !== confirmation) return { error: "As senhas não coincidem." };

  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  let role: UserRole | null = null;

  let passwordUpdateStage = "password-update-client-initialization";
  try {
    const supabase = await createClient();
    passwordUpdateStage = "auth-password-update";
    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      logAuthDiagnostic({ stage: passwordUpdateStage, flow: "password-update", error });
      return { error: "Não foi possível atualizar a senha. Solicite um novo link de recuperação." };
    }

    role = profile.role;
  } catch (error) {
    logAuthDiagnostic({
      stage: passwordUpdateStage,
      flow: "password-update",
      error,
      knownFailure: passwordUpdateStage === "password-update-client-initialization" ? "configuration" : undefined,
    });
    return { error: "O serviço de autenticação está indisponível ou não configurado." };
  }

  redirect(dashboardForRole(role));
}
