import "server-only";

import { classifyAuthError } from "@/lib/auth/recovery";

type AuthDiagnosticOptions = {
  stage: string;
  flow: "password-recovery" | "password-update" | "email-callback";
  error?: unknown;
  callbackKind?: "code" | "email-token";
  knownFailure?: "configuration" | "invalid-parameters";
};

export function logAuthDiagnostic({ stage, flow, error, callbackKind, knownFailure }: AuthDiagnosticOptions) {
  const details = knownFailure === "configuration"
    ? { category: "auth-configuration", errorCode: null, httpStatus: null, technicalMessage: "Required Supabase URL or site URL configuration is missing or invalid." }
    : knownFailure === "invalid-parameters" || error === undefined
      ? { category: "invalid-parameters", errorCode: null, httpStatus: null, technicalMessage: "Recovery input validation failed before contacting Supabase Auth." }
      : classifyAuthError(error);

  console.error("Supabase Auth flow diagnostic", {
    stage,
    flow,
    callbackKind,
    ...details,
    configuration: {
      supabaseUrlPresent: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()),
      publishableKeyPresent: Boolean(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim()),
      siteUrlPresent: Boolean(process.env.NEXT_PUBLIC_SITE_URL?.trim()),
    },
  });
}
