import { getSiteUrl } from "../site-url";

export type AccountActivationStatus = "pending" | "active" | "inconsistent";

export const ACCOUNT_ACTIVATION_METADATA_KEY = "erberus_account_status";
export const ACCOUNT_ACTIVATED_AT_METADATA_KEY = "erberus_activated_at";
export const ACCOUNT_ACTIVATION_VERIFIED_AT_METADATA_KEY = "erberus_activation_verified_at";

export function readAccountActivationStatus(appMetadata: unknown): AccountActivationStatus {
  if (typeof appMetadata !== "object" || appMetadata === null || Array.isArray(appMetadata)) return "inconsistent";
  const value = (appMetadata as Record<string, unknown>)[ACCOUNT_ACTIVATION_METADATA_KEY];
  return value === "pending" || value === "active" ? value : "inconsistent";
}

export function buildAccountActivationMetadata(
  appMetadata: unknown,
  status: "pending" | "active",
  activatedAt?: string,
): Record<string, unknown> {
  const existing = typeof appMetadata === "object" && appMetadata !== null && !Array.isArray(appMetadata)
    ? appMetadata as Record<string, unknown>
    : {};
  const next: Record<string, unknown> = { ...existing, [ACCOUNT_ACTIVATION_METADATA_KEY]: status };
  if (status === "active" && activatedAt) next[ACCOUNT_ACTIVATED_AT_METADATA_KEY] = activatedAt;
  else if (status === "pending") delete next[ACCOUNT_ACTIVATED_AT_METADATA_KEY];
  if (status === "active" || status === "pending") delete next[ACCOUNT_ACTIVATION_VERIFIED_AT_METADATA_KEY];
  return next;
}

export function markAccountActivationVerified(appMetadata: unknown, verifiedAt = new Date().toISOString()) {
  return {
    ...buildAccountActivationMetadata(appMetadata, "pending"),
    [ACCOUNT_ACTIVATION_VERIFIED_AT_METADATA_KEY]: verifiedAt,
  };
}

export function hasRecentAccountActivationVerification(appMetadata: unknown, now = Date.now()): boolean {
  if (readAccountActivationStatus(appMetadata) !== "pending") return false;
  if (typeof appMetadata !== "object" || appMetadata === null || Array.isArray(appMetadata)) return false;
  const verifiedAt = (appMetadata as Record<string, unknown>)[ACCOUNT_ACTIVATION_VERIFIED_AT_METADATA_KEY];
  if (typeof verifiedAt !== "string") return false;
  const timestamp = Date.parse(verifiedAt);
  const age = now - timestamp;
  return Number.isFinite(timestamp) && age >= -60_000 && age <= 60 * 60 * 1000;
}

export function accountActivationCallbackUrl(): string {
  return getSiteUrl("/auth/callback?next=/login/ativar");
}
