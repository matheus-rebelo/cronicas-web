import "server-only";

import { readPlayerDisplayName } from "@/lib/auth/player-management";
import { requireRole } from "@/lib/auth/profile";
import { listMasterCharacters } from "@/lib/characters/queries";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import type { CharacterStatus } from "@/types/characters";

export type ManagedPlayerCharacter = { id: string; name: string; status: CharacterStatus };
export type ManagedPlayer = { id: string; displayName: string; email: string | null; characters: ManagedPlayerCharacter[] };
export type UnassignedPlayerCharacter = ManagedPlayerCharacter;
export type PlayerDirectory = { players: ManagedPlayer[]; unassignedCharacters: UnassignedPlayerCharacter[] };

function logDirectoryFailure(stage: string, error: unknown) {
  if (process.env.NODE_ENV !== "development") return;
  const value = typeof error === "object" && error !== null ? error as Record<string, unknown> : {};
  const adminKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? "";
  const adminKeyKind = !adminKey
    ? "missing"
    : adminKey.startsWith("sb_publishable_")
      ? "publishable-key-in-admin-variable"
      : adminKey.startsWith("sb_secret_")
        ? "new-secret-key-format"
        : (adminKey.match(/\./g)?.length ?? 0) === 2
          ? "legacy-jwt-format"
          : "unknown-format";

    console.error("Player directory diagnostic", {
      stage,
      errorName: typeof value.name === "string" ? value.name : "UnknownError",
      errorCode: typeof value.code === "string" ? value.code : undefined,
      httpStatus: typeof value.status === "number" ? value.status : typeof value.statusCode === "number" ? value.statusCode : undefined,
      errorCategory: value.message === "permission denied for table profiles" ? "database-table-privilege-denied" : undefined,
    supabaseUrlConfigured: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()),
    publishableKeyConfigured: Boolean(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim()),
    adminKeyConfigured: Boolean(adminKey),
    adminKeyKind,
  });
}

export async function getMasterPlayerDirectory(): Promise<PlayerDirectory> {
  await requireRole("mestre");
  let stage = "admin-client-initialization";
  let diagnosticLogged = false;
  try {
    const admin = createAdminClient();
    const authenticated = await createClient();
    stage = "profile-and-character-queries";
    const [profilesResult, charactersResult] = await Promise.all([
      authenticated.from("profiles").select("id, role").eq("role", "jogador"),
      listMasterCharacters("pj"),
    ]);
    if (profilesResult.error || !profilesResult.data) {
      stage = "admin-profile-query";
      logDirectoryFailure(stage, profilesResult.error);
      diagnosticLogged = true;
      throw new Error("Unable to load the player directory.");
    }
    if (charactersResult.error || !charactersResult.data) {
      stage = "master-character-query";
      logDirectoryFailure(stage, charactersResult.error);
      diagnosticLogged = true;
      throw new Error("Unable to load the player directory.");
    }

    stage = "auth-admin-list-users";
    const authUsers = [];
    for (let page = 1; ; page += 1) {
      const result = await admin.auth.admin.listUsers({ page, perPage: 1000 });
      if (result.error) {
        logDirectoryFailure(stage, result.error);
        diagnosticLogged = true;
        throw new Error("Unable to load the player directory.");
      }
      authUsers.push(...result.data.users);
      if (result.data.users.length < 1000) break;
    }

    const authById = new Map(authUsers.map((user) => [user.id, user]));
    const profiles = profilesResult.data;
    const playerIds = new Set(profiles.map((profile) => profile.id));
    const characters = (charactersResult.data ?? []).map((character) => ({
      id: character.id,
      name: character.name || "Ficha sem nome",
      status: character.status,
      playerId: character.player_id,
    }));
    const players = profiles.map((profile) => {
      const authUser = authById.get(profile.id);
      return {
        id: profile.id,
        displayName: readPlayerDisplayName(authUser?.user_metadata) ?? "Nome não informado",
        email: authUser?.email ?? null,
        characters: characters
          .filter((character) => character.playerId === profile.id)
          .map(({ id, name, status }) => ({ id, name, status })),
      };
    }).sort((a, b) => a.displayName.localeCompare(b.displayName, "pt-BR"));

    return {
      players,
      unassignedCharacters: characters
        .filter((character) => !character.playerId || !playerIds.has(character.playerId))
        .map(({ id, name, status }) => ({ id, name, status })),
    };
  } catch (error) {
    if (!diagnosticLogged) logDirectoryFailure(stage, error);
    throw new Error("Unable to load the player directory.");
  }
}
