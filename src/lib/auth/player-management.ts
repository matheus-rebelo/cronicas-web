import { accountActivationCallbackUrl } from "./account-activation";

export type ValidPlayerInvite = { email: string; displayName: string };
export type PlayerInviteValidation = { ok: true; value: ValidPlayerInvite } | { ok: false; error: string };

export function validatePlayerInvite(emailValue: unknown, displayNameValue: unknown): PlayerInviteValidation {
  const email = typeof emailValue === "string" ? emailValue.trim().toLowerCase() : "";
  const displayName = typeof displayNameValue === "string" ? displayNameValue.trim() : "";
  if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: "Informe um endereço de e-mail válido." };
  }
  if (displayName.length > 120) return { ok: false, error: "O nome deve ter até 120 caracteres." };
  return { ok: true, value: { email, displayName } };
}

export function playerInviteRedirect(): string {
  return accountActivationCallbackUrl();
}

export function readPlayerDisplayName(metadata: unknown): string | null {
  if (typeof metadata !== "object" || metadata === null || Array.isArray(metadata)) return null;
  const values = metadata as Record<string, unknown>;
  for (const key of ["display_name", "full_name", "name"]) {
    const candidate = values[key];
    if (typeof candidate === "string" && candidate.trim()) return candidate.trim().slice(0, 120);
  }
  return null;
}
