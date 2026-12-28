import "server-only";

import { readAccountActivationStatus } from "@/lib/auth/account-activation";
import { logAuthDiagnostic } from "@/lib/auth/auth-diagnostics";
import { readPlayerDisplayName } from "@/lib/auth/player-management";
import { requireRole } from "@/lib/auth/profile";
import { listMasterCharacters } from "@/lib/characters/queries";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import type { CharacterStatus } from "@/types/characters";

export type ManagedPlayerCharacter = { id: string; name: string; status: CharacterStatus };
export type ManagedPlayer = {
  id: string;
  displayName: string;
  email: string | null;
  status: "pending" | "active" | "inconsistent";
  characters: ManagedPlayerCharacter[];
};
export type UnassignedPlayerCharacter = ManagedPlayerCharacter;
export type PlayerDirectory = { players: ManagedPlayer[]; unassignedCharacters: UnassignedPlayerCharacter[] };

export async function getMasterPlayerDirectory(): Promise<PlayerDirectory> {
  await requireRole("mestre");
  let stage = "admin-client-initialization";
  let diagnosticLogged = false;
  try {
    const admin = createAdminClient();
    const authenticated = await createClient();
    stage = "profile-and-character-queries";
    const [profilesResult, charactersResult] = await Promise.all([
      authenticated.from("profiles").select("id, role"),
      listMasterCharacters("pj"),
    ]);
    if (profilesResult.error || !profilesResult.data) {
      stage = "admin-profile-query";
      logAuthDiagnostic({ stage, flow: "list-player-directory", error: profilesResult.error });
      diagnosticLogged = true;
      throw new Error("Unable to load the player directory.");
    }
    if (charactersResult.error || !charactersResult.data) {
      stage = "master-character-query";
      logAuthDiagnostic({ stage, flow: "list-player-directory", error: charactersResult.error });
      diagnosticLogged = true;
      throw new Error("Unable to load the player directory.");
    }

    stage = "auth-admin-list-users";
    const authUsers = [];
    for (let page = 1; ; page += 1) {
      const result = await admin.auth.admin.listUsers({ page, perPage: 1000 });
      if (result.error) {
        logAuthDiagnostic({ stage, flow: "list-player-directory", error: result.error });
        diagnosticLogged = true;
        throw new Error("Unable to load the player directory.");
      }
      authUsers.push(...result.data.users);
      if (result.data.users.length < 1000) break;
    }

    const authById = new Map(authUsers.map((user) => [user.id, user]));
    const allProfiles = profilesResult.data;
    const profiles = allProfiles.filter((profile) => profile.role === "jogador");
    const playerIds = new Set(profiles.map((profile) => profile.id));
    const allProfileIds = new Set(allProfiles.map((profile) => profile.id));
    const characters = (charactersResult.data ?? []).map((character) => ({
      id: character.id,
      name: character.name || "Ficha sem nome",
      status: character.status,
      playerId: character.player_id,
    }));
    const players: ManagedPlayer[] = profiles.map((profile) => {
      const authUser = authById.get(profile.id);
      return {
        id: profile.id,
        displayName: readPlayerDisplayName(authUser?.user_metadata) ?? "Nome não informado",
        email: authUser?.email ?? null,
        status: authUser ? readAccountActivationStatus(authUser.app_metadata) : "inconsistent",
        characters: characters
          .filter((character) => character.playerId === profile.id)
          .map(({ id, name, status }) => ({ id, name, status })),
      };
    });

    // Invite records without a profiles row are visible as inconsistent, not
    // silently treated as active or omitted from the master's diagnostics.
    for (const authUser of authUsers) {
      if (allProfileIds.has(authUser.id) || !authUser.invited_at) continue;
      players.push({
        id: authUser.id,
        displayName: readPlayerDisplayName(authUser.user_metadata) ?? "Nome não informado",
        email: authUser.email ?? null,
        status: "inconsistent",
        characters: [],
      });
    }

    players.sort((a, b) => a.displayName.localeCompare(b.displayName, "pt-BR"));
    const inconsistentCount = players.filter((player) => player.status === "inconsistent").length;
    if (inconsistentCount > 0) {
      logAuthDiagnostic({
        stage: "profile-auth-status-reconciliation",
        flow: "player-account-integrity",
        knownFailure: "account-inconsistency",
      });
    }

    return {
      players,
      unassignedCharacters: characters
        .filter((character) => !character.playerId || !playerIds.has(character.playerId))
        .map(({ id, name, status }) => ({ id, name, status })),
    };
  } catch (error) {
    if (!diagnosticLogged) logAuthDiagnostic({ stage, flow: "list-player-directory", error });
    throw new Error("Unable to load the player directory.");
  }
}
