import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const authMocks = vi.hoisted(() => ({
  exchangeCodeForSession: vi.fn(),
  verifyOtp: vi.fn(),
}));

vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn(async () => ({ auth: authMocks })),
}));
vi.mock("@/lib/auth/auth-diagnostics", () => ({ logAuthDiagnostic: vi.fn() }));

import { GET } from "@/app/auth/callback/route";

const originalSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;

describe("auth callback redirects", () => {
  beforeEach(() => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://cronicas-web-seven.vercel.app";
    authMocks.exchangeCodeForSession.mockResolvedValue({ error: null });
    authMocks.verifyOtp.mockResolvedValue({ error: null });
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
});
