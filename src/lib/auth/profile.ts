import { redirect } from "next/navigation";
import { getSupabaseEnvironment } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export type UserRole = "mestre" | "jogador";

export type AuthenticatedProfile = {
  id: string;
  role: UserRole;
};

export function dashboardForRole(role: UserRole) {
  return role === "mestre" ? "/mestre" : "/jogador";
}

export async function getCurrentProfile(): Promise<AuthenticatedProfile | null> {
  try {
    getSupabaseEnvironment();
  } catch {
    return null;
  }

  // Keep this outside the catch below: cookies() is a Next request-time API.
  // Swallowing its prerender signal could make an auth page static.
  const supabase = await createClient();

  try {
    const { data: claimsData, error: claimsError } = await supabase.auth.getClaims();
    const userId = claimsData?.claims?.sub;

    if (claimsError || typeof userId !== "string") return null;

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("id, role")
      .eq("id", userId)
      .maybeSingle();

    if (
      profileError ||
      !profile ||
      (profile.role !== "mestre" && profile.role !== "jogador")
    ) {
      return null;
    }

    return { id: profile.id, role: profile.role };
  } catch {
    // Misconfiguration, an unapplied migration, or an auth failure must deny access.
    return null;
  }
}

export async function requireProfile() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");
  return profile;
}

export async function requireRole(role: UserRole) {
  const profile = await requireProfile();
  if (profile.role !== role) redirect(dashboardForRole(profile.role));
  return profile;
}
