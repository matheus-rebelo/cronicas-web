import { NextResponse, type NextRequest } from "next/server";
import { markAccountActivationVerified, readAccountActivationStatus } from "@/lib/auth/account-activation";
import { authCallbackDestination, readAuthCallbackCredential } from "@/lib/auth/auth-callback";
import { logAuthDiagnostic } from "@/lib/auth/auth-diagnostics";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { getSiteUrl } from "@/lib/site-url";

function redirect(path: string) {
  return NextResponse.redirect(getSiteUrl(path));
}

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
  if (!credential) {
    logAuthDiagnostic({ stage: "callback-credential-validation", flow: "email-callback", knownFailure: "invalid-parameters" });
    return redirect("/login?auth_error=callback");
  }

  const requestedNext = request.nextUrl.searchParams.get("next");
  const inviteCallback = credential.kind === "email-token" && credential.type === "invite";
  const destination = inviteCallback ? "/login/ativar" : authCallbackDestination(requestedNext);
  const activationFlow = destination === "/login/ativar";
  let stage = "callback-client-initialization";
  const callbackKind: "code" | "email-token" = credential.kind;

  try {
    const supabase = await createClient();
    stage = "preexisting-session-check";
    const before = await supabase.auth.getClaims();
    const previousUserId = typeof before.data?.claims?.sub === "string" ? before.data.claims.sub : null;

    stage = credential.kind === "code" ? "pkce-code-exchange" : "email-token-verification";
    const authResult = credential.kind === "code"
      ? await supabase.auth.exchangeCodeForSession(credential.code)
      : await supabase.auth.verifyOtp({ token_hash: credential.tokenHash, type: credential.type });

    if (authResult.error) {
      logAuthDiagnostic({ stage, flow: "email-callback", callbackKind, error: authResult.error });
      return inviteCallback ? redirect("/login/ativar?status=invalid") : redirect("/login?auth_error=callback");
    }

    const resultUserId = authResult.data.user?.id ?? authResult.data.session?.user.id ?? null;
    stage = "verified-session-identity-check";
    const verifiedClaims = await supabase.auth.getClaims();
    const sessionUserId = typeof verifiedClaims.data?.claims?.sub === "string" ? verifiedClaims.data.claims.sub : null;
    if (!resultUserId || !sessionUserId || resultUserId.toLowerCase() !== sessionUserId.toLowerCase()) {
      logAuthDiagnostic({ stage, flow: "email-callback", callbackKind, knownFailure: "account-inconsistency" });
      await supabase.auth.signOut();
      return activationFlow ? redirect("/login/ativar?status=invalid") : redirect("/login?auth_error=callback");
    }

    if (activationFlow) {
      stage = "verified-player-profile-check";
      const profile = await supabase.from("profiles").select("id, role").eq("id", resultUserId).maybeSingle();
      if (profile.error || profile.data?.role !== "jogador") {
        logAuthDiagnostic({ stage, flow: "player-account-integrity", error: profile.error, knownFailure: profile.error ? undefined : "account-inconsistency" });
        await supabase.auth.signOut();
        return redirect("/login/ativar?status=setup-error");
      }

      stage = "activation-status-validation";
      const admin = createAdminClient();
      const user = await admin.auth.admin.getUserById(resultUserId);
      if (user.error || !user.data.user) {
        logAuthDiagnostic({ stage, flow: "player-account-integrity", error: user.error ?? new Error("Missing invited Auth user.") });
        await supabase.auth.signOut();
        return redirect("/login/ativar?status=setup-error");
      }

      const status = readAccountActivationStatus(user.data.user.app_metadata);
      if (status === "active") return redirect("/jogador");
      if (inviteCallback || status === "pending") {
        stage = "record-invitation-activation-state";
        const marked = await admin.auth.admin.updateUserById(resultUserId, {
          app_metadata: markAccountActivationVerified(user.data.user.app_metadata),
        });
        if (marked.error || readAccountActivationStatus(marked.data.user?.app_metadata) !== "pending") {
          logAuthDiagnostic({ stage, flow: "player-account-integrity", error: marked.error ?? new Error("Pending state was not confirmed.") });
          return redirect("/login/ativar?status=setup-error");
        }
      } else {
        logAuthDiagnostic({ stage, flow: "player-account-integrity", knownFailure: "account-inconsistency" });
        return redirect("/login/ativar?status=setup-error");
      }
    }

    if (activationFlow) {
      const conflict = previousUserId && previousUserId.toLowerCase() !== resultUserId.toLowerCase();
      return redirect(conflict ? "/login/ativar?session_conflict=1" : "/login/ativar");
    }
    return redirect(destination);
  } catch (error) {
    logAuthDiagnostic({
      stage,
      flow: "email-callback",
      callbackKind,
      error,
      knownFailure: stage === "callback-client-initialization" ? "configuration" : undefined,
    });
    return activationFlow ? redirect("/login/ativar?status=setup-error") : redirect("/login?auth_error=configuration");
  }
}
