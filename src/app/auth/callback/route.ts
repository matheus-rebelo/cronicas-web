import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { authCallbackDestination, readAuthCallbackCredential } from "@/lib/auth/auth-callback";
import { logAuthDiagnostic } from "@/lib/auth/auth-diagnostics";
import { getSiteUrl } from "@/lib/site-url";

export async function GET(request: NextRequest) {
  try {
    // Resolve the canonical origin before handling any callback. Never derive an
    // authentication redirect from a proxy-controlled Host/Forwarded header.
    getSiteUrl("/login");
  } catch (error) {
    logAuthDiagnostic({ stage: "callback-site-url-resolution", flow: "email-callback", error, knownFailure: "configuration" });
    return NextResponse.json({ error: "Authentication callback is not configured." }, { status: 500 });
  }

  const credential = readAuthCallbackCredential(request.nextUrl.searchParams);
  const destination = authCallbackDestination(request.nextUrl.searchParams.get("next"));
  if (!credential) {
    logAuthDiagnostic({ stage: "callback-credential-validation", flow: "email-callback", knownFailure: "invalid-parameters" });
    return NextResponse.redirect(getSiteUrl("/login?auth_error=callback"));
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
      return NextResponse.redirect(getSiteUrl("/login?auth_error=callback"));
    }

    return NextResponse.redirect(getSiteUrl(destination));
  } catch (error) {
    logAuthDiagnostic({
      stage,
      flow: "email-callback",
      callbackKind: credential.kind,
      error,
      knownFailure: stage === "callback-client-initialization" ? "configuration" : undefined,
    });
    return NextResponse.redirect(getSiteUrl("/login?auth_error=configuration"));
  }
}
