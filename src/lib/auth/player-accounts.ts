import "server-only";

import { readAccountActivationStatus } from "@/lib/auth/account-activation";
import { logAuthDiagnostic } from "@/lib/auth/auth-diagnostics";
import { readPlayerDisplayName } from "@/lib/auth/player-management";
import { requireRole } from "@/lib/auth/profile";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import type { CharacterProfileOption, PlayerAccountStatus } from "@/types/characters";

export type MasterPlayerAccount = CharacterProfileOption;

function getLegacyAccountStatus(user: { app_metadata?: unknown; invited_at?: string | null; last_sign_in_at?: string | null }): PlayerAccountStatus {
  const explicit = readAccountActivationStatus(user.app_metadata);
  if (explicit === "active" || explicit === "pending") return explicit;
  const metadata = typeof user.app_metadata === "object" && user.app_metadata !== null && !Array.isArray(user.app_metadata)
    ? user.app_metadata as Record<string, unknown>
    : {};
  if (!Object.hasOwn(metadata, "erberus_account_status") && user.invited_at && !user.last_sign_in_at) return "awaiting-activation";
  return "inconsistent";
}

export async function listMasterPlayerAccounts(): Promise<MasterPlayerAccount[]> {
  await requireRole("mestre");
  let stage = "master-profile-query";
  try {
    const authenticated = await createClient();
    const profilesResult = await authenticated.from("profiles").select("id, role");
    if (profilesResult.error || !profilesResult.data) {
      logAuthDiagnostic({ stage, flow: "list-player-directory", error: profilesResult.error });
      throw new Error("Could not list master-authorized profiles.");
    }

    stage = "auth-admin-list-users";
    const admin = createAdminClient();
    const authUsers = [];
    for (let page = 1; ; page += 1) {
      const result = await admin.auth.admin.listUsers({ page, perPage: 1000 });
      if (result.error) {
        logAuthDiagnostic({ stage, flow: "list-player-directory", error: result.error });
        throw new Error("Could not list Auth users.");
      }
      authUsers.push(...result.data.users);
      if (result.data.users.length < 1000) break;
    }

    const authById = new Map(authUsers.map((user) => [user.id, user]));
    const profiles = profilesResult.data;
    const profileById = new Map(profiles.map((profile) => [profile.id, profile]));
    const accounts: MasterPlayerAccount[] = profiles
      .filter((profile) => profile.role === "jogador")
      .map((profile) => {
        const authUser = authById.get(profile.id);
        return {
          id: profile.id,
          role: "jogador",
          displayName: authUser ? readPlayerDisplayName(authUser.user_metadata) : null,
          email: authUser?.email ?? null,
          status: authUser ? getLegacyAccountStatus(authUser) : "inconsistent",
          profilePresent: true,
        };
      });

    // Surface invited Auth rows whose profile trigger did not produce a player
    // profile, but never offer such rows in character-link selectors.
    for (const user of authUsers) {
      if (profileById.has(user.id)) continue;
      const status = getLegacyAccountStatus(user);
      if (!user.invited_at && status === "inconsistent") continue;
      accounts.push({
        id: user.id,
        role: "jogador",
        displayName: readPlayerDisplayName(user.user_metadata),
        email: user.email ?? null,
        status: "inconsistent",
        profilePresent: false,
      });
    }

    accounts.sort((left, right) => {
      const leftLabel = left.displayName || left.email || "";
      const rightLabel = right.displayName || right.email || "";
      return leftLabel.localeCompare(rightLabel, "pt-BR");
    });
    if (accounts.some((account) => account.status === "inconsistent")) {
      logAuthDiagnostic({ stage: "profile-auth-reconciliation", flow: "player-account-integrity", knownFailure: "account-inconsistency" });
    }
    return accounts;
  } catch (error) {
    if (!(error instanceof Error && error.message.startsWith("Could not list"))) {
      logAuthDiagnostic({ stage, flow: "list-player-directory", error });
    }
    throw new Error("Unable to load player accounts.");
  }
}
