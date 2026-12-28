import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { authCallbackDestination, readAuthCallbackCredential } from "@/lib/auth/auth-callback";
import { logAuthDiagnostic } from "@/lib/auth/auth-diagnostics";

export async function GET(request: NextRequest) {
  const credential = readAuthCallbackCredential(request.nextUrl.searchParams);
  const destination = authCallbackDestination(request.nextUrl.searchParams.get("next"));
  if (!credential) {
    logAuthDiagnostic({ stage: "callback-credential-validation", flow: "email-callback", knownFailure: "invalid-parameters" });
    return NextResponse.redirect(new URL("/login?auth_error=callback", request.url));
  }

  let stage = "callback-client-initialization";
  try {
    const supabase = await createClient();
    stage = credential.kind === "code" ? "pkce-code-exchange" : "email-token-verification";
    const { error } = credential.kind === "code"
      ? await supabase.auth.exchangeCodeForSession(credential.code)
      : await supabase.auth.verifyOtp({ token_hash: credential.tokenHash, type: credential.type });
    if (error) {
      logAuthDiagnostic({ stage, flow: "email-callback", callbackKind: credential.kind, error });
      return NextResponse.redirect(new URL("/login?auth_error=callback", request.url));
    }

    return NextResponse.redirect(new URL(destination, request.url));
  } catch (error) {
    logAuthDiagnostic({
      stage,
      flow: "email-callback",
      callbackKind: credential.kind,
      error,
      knownFailure: stage === "callback-client-initialization" ? "configuration" : undefined,
    });
    return NextResponse.redirect(new URL("/login?auth_error=configuration", request.url));
  }
}
