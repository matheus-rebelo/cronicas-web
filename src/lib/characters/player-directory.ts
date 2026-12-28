import "server-only";

import { readPlayerDisplayName } from "@/lib/auth/player-management";
import { requireRole } from "@/lib/auth/profile";
import { listMasterCharacters } from "@/lib/characters/queries";
import { createAdminClient } from "@/lib/supabase/admin";
import type { CharacterStatus } from "@/types/characters";

export type ManagedPlayerCharacter = { id: string; name: string; status: CharacterStatus };
export type ManagedPlayer = { id: string; displayName: string; email: string | null; characters: ManagedPlayerCharacter[] };
export type UnassignedPlayerCharacter = ManagedPlayerCharacter;
export type PlayerDirectory = { players: ManagedPlayer[]; unassignedCharacters: UnassignedPlayerCharacter[] };

export async function getMasterPlayerDirectory(): Promise<PlayerDirectory> {
  await requireRole("mestre");
  const admin = createAdminClient();
  const [profilesResult, charactersResult] = await Promise.all([
    admin.from("profiles").select("id, role").eq("role", "jogador"),
    listMasterCharacters("pj"),
  ]);
  if (profilesResult.error || !profilesResult.data || charactersResult.error || !charactersResult.data) {
    throw new Error("Unable to load the player directory.");
  }

  const authUsers = [];
  for (let page = 1; ; page += 1) {
    const result = await admin.auth.admin.listUsers({ page, perPage: 1000 });
    if (result.error) throw new Error("Unable to load the player directory.");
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
}
