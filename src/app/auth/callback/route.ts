import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { authCallbackDestination, readAuthCallbackCredential } from "@/lib/auth/auth-callback";

export async function GET(request: NextRequest) {
  const credential = readAuthCallbackCredential(request.nextUrl.searchParams);
  const destination = authCallbackDestination(request.nextUrl.searchParams.get("next"));
  if (!credential) {
    return NextResponse.redirect(new URL("/login?auth_error=callback", request.url));
  }

  try {
    const supabase = await createClient();
    const { error } = credential.kind === "code"
      ? await supabase.auth.exchangeCodeForSession(credential.code)
      : await supabase.auth.verifyOtp({ token_hash: credential.tokenHash, type: credential.type });
    if (error) {
      return NextResponse.redirect(new URL("/login?auth_error=callback", request.url));
    }

    return NextResponse.redirect(new URL(destination, request.url));
  } catch {
    return NextResponse.redirect(new URL("/login?auth_error=configuration", request.url));
  }
}
