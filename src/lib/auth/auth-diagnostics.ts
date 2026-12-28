import "server-only";

import { classifyAuthError } from "@/lib/auth/recovery";
import { classifyPlayerSaveError } from "@/lib/auth/player-save-error";
import type { AuthCallbackParameterPresence } from "@/lib/auth/auth-callback";

type AuthDiagnosticOptions = {
  stage: string;
  flow:
    | "password-recovery"
    | "password-update"
    | "email-callback"
    | "list-player-directory"
    | "invite-player"
    | "resend-player-activation"
    | "send-player-recovery"
    | "activate-player-account"
    | "revoke-player-access"
    | "player-account-integrity"
    | "save-player-character";
  error?: unknown;
  callbackKind?: "code" | "email-token" | "unrecognized";
  callbackParameters?: AuthCallbackParameterPresence;
  knownFailure?: "configuration" | "invalid-parameters" | "account-inconsistency";
};

export function logAuthDiagnostic({ stage, flow, error, callbackKind, callbackParameters, knownFailure }: AuthDiagnosticOptions) {
  const details = knownFailure === "configuration"
    ? { category: "auth-configuration", errorCode: null, httpStatus: null, technicalMessage: "Required Supabase URL or site URL configuration is missing or invalid." }
    : knownFailure === "account-inconsistency"
      ? { category: "account-inconsistency", errorCode: null, httpStatus: null, technicalMessage: "Auth and application profile activation state require administrative review." }
    : knownFailure === "invalid-parameters" || error === undefined
      ? {
        category: "invalid-parameters",
        errorCode: null,
        httpStatus: null,
        technicalMessage: flow === "email-callback"
          ? "Callback credential validation failed before token verification."
          : "Recovery input validation failed before contacting Supabase Auth.",
      }
      : flow === "save-player-character"
        ? classifyPlayerSaveError(error)
        : classifyAuthError(error);

  console.error("Account management diagnostic", {
    operation: flow,
    stage,
    callbackKind,
    callbackParameters,
    ...details,
    configuration: {
      supabaseUrlPresent: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()),
      publishableKeyPresent: Boolean(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim()),
      siteUrlPresent: Boolean(process.env.NEXT_PUBLIC_SITE_URL?.trim()),
    },
  });
}
