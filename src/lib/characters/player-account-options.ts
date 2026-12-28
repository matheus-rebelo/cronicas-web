import type { CharacterProfileOption, PlayerAccountStatus } from "@/types/characters";

export const PLAYER_ACCOUNT_STATUS_LABEL: Record<PlayerAccountStatus, string> = {
  "awaiting-activation": "Aguardando ativação",
  pending: "Convite pendente",
  active: "Conta ativa",
  inconsistent: "Cadastro inconsistente",
};

export function playerAccountPrimaryLabel(account: CharacterProfileOption): string {
  return account.displayName?.trim() || account.email || "Conta sem nome/e-mail";
}

export function playerAccountOptionLabel(account: CharacterProfileOption): string {
  const primary = playerAccountPrimaryLabel(account);
  const emailSecondary = account.displayName?.trim() && account.email ? ` · ${account.email}` : "";
  return `${primary}${emailSecondary} · ${PLAYER_ACCOUNT_STATUS_LABEL[account.status]}`;
}

export function filterPlayerAccountOptions(
  options: readonly CharacterProfileOption[],
  search: string,
  selectedId: string,
): CharacterProfileOption[] {
  const eligible = options.filter((option) => option.profilePresent || option.id === selectedId);
  const query = search.trim().toLocaleLowerCase();
  if (!query) return [...eligible];
  return eligible.filter((option) => `${option.displayName ?? ""} ${option.email ?? ""} ${PLAYER_ACCOUNT_STATUS_LABEL[option.status]}`
    .toLocaleLowerCase().includes(query));
}
