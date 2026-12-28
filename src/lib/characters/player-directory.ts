import "server-only";

import { listMasterPlayerAccounts } from "@/lib/auth/player-accounts";
import { listMasterCharacters } from "@/lib/characters/queries";
import type { CharacterStatus, PlayerAccountStatus } from "@/types/characters";

export type ManagedPlayerCharacter = { id: string; name: string; status: CharacterStatus };
export type ManagedPlayer = {
  id: string;
  role: "jogador";
  displayName: string | null;
  email: string | null;
  status: PlayerAccountStatus;
  profilePresent: boolean;
  characters: ManagedPlayerCharacter[];
};
export type UnassignedPlayerCharacter = ManagedPlayerCharacter;
export type PlayerDirectory = { players: ManagedPlayer[]; unassignedCharacters: UnassignedPlayerCharacter[] };

export async function getMasterPlayerDirectory(): Promise<PlayerDirectory> {
  const [accounts, charactersResult] = await Promise.all([
    listMasterPlayerAccounts(),
    listMasterCharacters("pj"),
  ]);
  if (charactersResult.error || !charactersResult.data) {
    throw new Error("Unable to load master characters for the player directory.");
  }

  const playerIds = new Set(accounts.filter((account) => account.profilePresent).map((account) => account.id));
  const characters = charactersResult.data.map((character) => ({
    id: character.id,
    name: character.name || "Ficha sem nome",
    status: character.status,
    playerId: character.player_id,
  }));

  return {
    players: accounts.map((account) => ({
      ...account,
      characters: characters
        .filter((character) => character.playerId === account.id)
        .map(({ id, name, status }) => ({ id, name, status })),
    })),
    unassignedCharacters: characters
      .filter((character) => !character.playerId || !playerIds.has(character.playerId))
      .map(({ id, name, status }) => ({ id, name, status })),
  };
}
