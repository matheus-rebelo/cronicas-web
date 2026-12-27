"use server";

import { redirect } from "next/navigation";
import { dashboardForRole, getCurrentProfile, type UserRole } from "@/lib/auth/profile";
import { getSupabaseEnvironment } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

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
  const email = String(formData.get("email") ?? "").trim();
  if (!email) return { message: null, error: "Informe o e-mail da conta." };

  try {
    const supabase = await createClient();
    const { siteUrl } = getSupabaseEnvironment();
    if (!siteUrl) {
      return { message: null, error: "A URL pública do site não está configurada." };
    }
    const redirectTo = new URL("/auth/callback?next=/login/redefinir-senha", siteUrl).toString();
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });

    if (error) {
      return { message: null, error: "Não foi possível solicitar a recuperação agora. Tente novamente." };
    }

    return {
      message: "Se houver uma conta elegível, as instruções de recuperação serão enviadas.",
      error: null,
    };
  } catch {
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

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.updateUser({ password });
    if (error) return { error: "Não foi possível atualizar a senha. Solicite um novo link de recuperação." };

    role = profile.role;
  } catch {
    return { error: "O serviço de autenticação está indisponível ou não configurado." };
  }

  redirect(dashboardForRole(role));
}
