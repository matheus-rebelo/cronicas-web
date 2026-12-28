import { getSiteUrl } from "../site-url";

export type RecoveryEmailResult =
  | { ok: true; email: string }
  | { ok: false; reason: "missing" | "invalid" };

export function normalizeRecoveryEmail(value: unknown): RecoveryEmailResult {
  if (typeof value !== "string" || !value.trim()) return { ok: false, reason: "missing" };
  const email = value.trim().toLowerCase();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, reason: "invalid" };
  }
  return { ok: true, email };
}

export function passwordRecoveryRedirect(): string {
  return getSiteUrl("/auth/callback?next=/login/redefinir-senha");
}

export type AuthDiagnosticCategory =
  | "invalid-parameters"
  | "rate-limited"
  | "redirect-configuration"
  | "email-restriction"
  | "auth-configuration"
  | "authentication"
  | "network-or-runtime"
  | "unclassified-auth-error";

export function classifyAuthError(error: unknown): {
  errorCode: string | null;
  httpStatus: number | null;
  category: AuthDiagnosticCategory;
  technicalMessage: string;
} {
  const value = typeof error === "object" && error !== null ? error as Record<string, unknown> : {};
  const rawCode = typeof value.code === "string" ? value.code : "";
  const errorCode = /^[a-z0-9_-]{1,80}$/i.test(rawCode) ? rawCode : null;
  const statusValue = typeof value.status === "number" ? value.status : value.statusCode;
  const httpStatus = typeof statusValue === "number" && statusValue >= 100 && statusValue <= 599 ? statusValue : null;
  const rawMessage = typeof value.message === "string" ? value.message.toLowerCase() : "";
  const code = (errorCode ?? "").toLowerCase();

  if (/invalid.*(email|parameter)|email.*invalid|validation/.test(code) || /invalid email|email.*invalid/.test(rawMessage)) {
    return { errorCode, httpStatus, category: "invalid-parameters", technicalMessage: "Supabase rejected an invalid recovery parameter." };
  }
  if (/rate|too_many|over_email_send_rate_limit/.test(`${code} ${rawMessage}`)) {
    return { errorCode, httpStatus, category: "rate-limited", technicalMessage: "Supabase Auth rate limit prevented the recovery request." };
  }
  if (/redirect|redirect_to/.test(`${code} ${rawMessage}`)) {
    return { errorCode, httpStatus, category: "redirect-configuration", technicalMessage: "The recovery redirect was rejected by Supabase Auth configuration." };
  }
  if (/email.*(not.*authorized|not.*allowed|provider|send|smtp)|smtp|mail.*disabled/.test(`${code} ${rawMessage}`)) {
    return { errorCode, httpStatus, category: "email-restriction", technicalMessage: "Supabase Auth reported an email-delivery restriction." };
  }
  if (httpStatus === 401 || httpStatus === 403 || /api_key|apikey|unauthorized|forbidden/.test(`${code} ${rawMessage}`)) {
    return { errorCode, httpStatus, category: "auth-configuration", technicalMessage: "Supabase Auth rejected the project credentials or request authorization." };
  }
  if (error instanceof Error && !("status" in error) && !("statusCode" in error)) {
    return { errorCode, httpStatus, category: "network-or-runtime", technicalMessage: "The request failed before Supabase returned an Auth response." };
  }
  return { errorCode, httpStatus, category: "unclassified-auth-error", technicalMessage: "Supabase Auth returned an unclassified recovery error." };
}
