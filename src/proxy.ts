import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseEnvironment } from "@/lib/supabase/env";

export async function proxy(request: NextRequest) {
  let environment: ReturnType<typeof getSupabaseEnvironment>;
  try {
    environment = getSupabaseEnvironment();
  } catch {
    // Protected pages independently fail closed when Supabase is unavailable.
    return NextResponse.next({ request });
  }

  let response = NextResponse.next({ request });
  const supabase = createServerClient(environment.url, environment.publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers).forEach(([name, value]) => response.headers.set(name, value));
      },
    },
  });

  try {
    // Verify/refresh the cookie token before a server page reads authorization data.
    await supabase.auth.getClaims();
  } catch {
    // Server pages also verify claims and deny access if this request fails.
  }

  return response;
}

export const config = {
  matcher: ["/login", "/login/:path*", "/auth/:path*", "/mestre/:path*", "/jogador/:path*", "/personagens/:path*"],
};
