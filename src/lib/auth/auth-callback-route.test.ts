import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const authMocks = vi.hoisted(() => ({
  exchangeCodeForSession: vi.fn(),
  verifyOtp: vi.fn(),
  getClaims: vi.fn(),
  signOut: vi.fn(),
}));
const routeMocks = vi.hoisted(() => ({
  profileLookup: vi.fn(),
  getUserById: vi.fn(),
  updateUserById: vi.fn(),
  log: vi.fn(),
}));

vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn(async () => ({
    auth: authMocks,
    from: vi.fn(() => ({ select: vi.fn(() => ({ eq: vi.fn(() => ({ maybeSingle: routeMocks.profileLookup })) })) })),
  })),
}));
vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: vi.fn(() => ({ auth: { admin: { getUserById: routeMocks.getUserById, updateUserById: routeMocks.updateUserById } } })),
}));
vi.mock("@/lib/auth/auth-diagnostics", () => ({ logAuthDiagnostic: routeMocks.log }));

import { GET } from "@/app/auth/callback/route";

const originalSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;

describe("auth callback redirects", () => {
  beforeEach(() => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://cronicas-web-seven.vercel.app";
    const user = { id: "player-id" };
    authMocks.exchangeCodeForSession.mockResolvedValue({ data: { user, session: { user } }, error: null });
    authMocks.verifyOtp.mockResolvedValue({ data: { user, session: { user } }, error: null });
    authMocks.getClaims.mockResolvedValue({ data: { claims: { sub: "player-id" } }, error: null });
    authMocks.signOut.mockResolvedValue({ error: null });
    routeMocks.profileLookup.mockResolvedValue({ data: { id: "player-id", role: "jogador" }, error: null });
    routeMocks.getUserById.mockResolvedValue({ data: { user: { id: "player-id", app_metadata: {} } }, error: null });
    routeMocks.updateUserById.mockImplementation(async (id, attributes) => ({ data: { user: { id, app_metadata: attributes.app_metadata } }, error: null }));
  });

  afterEach(() => {
    vi.clearAllMocks();
    if (originalSiteUrl === undefined) delete process.env.NEXT_PUBLIC_SITE_URL;
    else process.env.NEXT_PUBLIC_SITE_URL = originalSiteUrl;
  });

  it("uses the configured production origin even when request and forwarded hosts differ", async () => {
    const request = new NextRequest(
      "https://team-preview.example.invalid/auth/callback?code=test-code&next=/login/redefinir-senha",
      { headers: { host: "team-preview.example.invalid", "x-forwarded-host": "another-preview.example.invalid" } },
    );

    const response = await GET(request);
    expect(response.headers.get("location")).toBe("https://cronicas-web-seven.vercel.app/login/redefinir-senha");
  });

  it("keeps error redirects on the configured origin", async () => {
    authMocks.exchangeCodeForSession.mockResolvedValueOnce({ error: { code: "bad_code_verifier", status: 400 } });
    const request = new NextRequest("https://team-preview.example.invalid/auth/callback?code=bad-code");

    const response = await GET(request);
    expect(response.headers.get("location")).toBe("https://cronicas-web-seven.vercel.app/login?auth_error=callback");
  });

  it("validates an invite and explicitly reports when it replaced another session", async () => {
    authMocks.getClaims
      .mockResolvedValueOnce({ data: { claims: { sub: "master-id" } }, error: null })
      .mockResolvedValueOnce({ data: { claims: { sub: "player-id" } }, error: null });
    authMocks.verifyOtp.mockResolvedValueOnce({ data: { user: { id: "player-id" }, session: { user: { id: "player-id" } } }, error: null });

    const request = new NextRequest("https://team-preview.example.invalid/auth/callback?token_hash=secret-test-value&type=invite");
    const response = await GET(request);

    expect(response.headers.get("location")).toBe("https://cronicas-web-seven.vercel.app/login/ativar?session_conflict=1");
    expect(routeMocks.updateUserById).toHaveBeenCalledWith("player-id", expect.objectContaining({
      app_metadata: expect.objectContaining({ erberus_account_status: "pending" }),
    }));
  });

  it("activates a token-hash invite in a browser with no prior session", async () => {
    authMocks.getClaims
      .mockResolvedValueOnce({ data: { claims: null }, error: null })
      .mockResolvedValueOnce({ data: { claims: { sub: "player-id" } }, error: null });
    const request = new NextRequest(
      "https://team-preview.example.invalid/auth/callback?next=%2Flogin%2Fativar&token_hash=single-use-invite-hash&type=invite",
    );
    const response = await GET(request);
    expect(authMocks.verifyOtp).toHaveBeenCalledWith({ token_hash: "single-use-invite-hash", type: "invite" });
    expect(response.headers.get("location")).toBe("https://cronicas-web-seven.vercel.app/login/ativar");
  });

  it("routes invalid invitation tokens to the activation error page", async () => {
    authMocks.verifyOtp.mockResolvedValueOnce({ error: { code: "otp_expired", status: 403 } });
    const request = new NextRequest("https://team-preview.example.invalid/auth/callback?token_hash=secret-test-value&type=invite");
    const response = await GET(request);
    expect(response.headers.get("location")).toBe("https://cronicas-web-seven.vercel.app/login/ativar?status=invalid");
  });

  it("routes a missing invite token to a visible error and logs presence, never the supplied values", async () => {
    const request = new NextRequest(
      "https://team-preview.example.invalid/auth/callback?type=invite&next=%2Flogin%2Fativar&error=access_denied&error_code=otp_expired&error_description=Private+Auth+detail",
    );
    const response = await GET(request);
    expect(response.headers.get("location")).toBe("https://cronicas-web-seven.vercel.app/login/ativar?status=invalid");
    expect(routeMocks.log).toHaveBeenCalledWith(expect.objectContaining({
      stage: "callback-credential-validation",
      flow: "email-callback",
      callbackKind: "unrecognized",
      callbackParameters: {
        hasCode: false,
        hasTokenHash: false,
        hasType: true,
        typeSupported: true,
        hasNext: true,
        nextAllowed: true,
        hasAuthError: true,
        hasAuthErrorCode: true,
        hasAuthErrorDescription: true,
      },
    }));
    expect(JSON.stringify(routeMocks.log.mock.calls)).not.toContain("Private Auth detail");
    expect(JSON.stringify(routeMocks.log.mock.calls)).not.toContain("otp_expired");
  });

  it("verifies a recovery TokenHash in a browser with no existing session", async () => {
    authMocks.getClaims
      .mockResolvedValueOnce({ data: { claims: null }, error: null })
      .mockResolvedValueOnce({ data: { claims: { sub: "player-id" } }, error: null });
    const request = new NextRequest(
      "https://team-preview.example.invalid/auth/callback?next=%2Flogin%2Fredefinir-senha&token_hash=single-use-test-hash&type=recovery",
    );
    const response = await GET(request);
    expect(authMocks.verifyOtp).toHaveBeenCalledWith({ token_hash: "single-use-test-hash", type: "recovery" });
    expect(response.headers.get("location")).toBe("https://cronicas-web-seven.vercel.app/login/redefinir-senha");
  });

  it("signals a different preexisting session before showing the reset form", async () => {
    authMocks.getClaims
      .mockResolvedValueOnce({ data: { claims: { sub: "master-id" } }, error: null })
      .mockResolvedValueOnce({ data: { claims: { sub: "player-id" } }, error: null });
    const request = new NextRequest(
      "https://team-preview.example.invalid/auth/callback?next=%2Flogin%2Fredefinir-senha&token_hash=recovery-hash&type=recovery",
    );
    const response = await GET(request);
    expect(response.headers.get("location")).toBe("https://cronicas-web-seven.vercel.app/login/redefinir-senha?session_conflict=1");
  });

  it("shows invalid recovery links on the reset page rather than returning silently to login", async () => {
    authMocks.verifyOtp.mockResolvedValueOnce({ error: { code: "otp_expired", status: 403 } });
    const request = new NextRequest(
      "https://team-preview.example.invalid/auth/callback?next=%2Flogin%2Fredefinir-senha&token_hash=expired-test-hash&type=recovery",
    );
    const response = await GET(request);
    expect(response.headers.get("location")).toBe("https://cronicas-web-seven.vercel.app/login/redefinir-senha?status=invalid");
  });
});
