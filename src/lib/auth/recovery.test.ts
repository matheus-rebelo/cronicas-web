import { describe, expect, it, vi } from "vitest";
import { classifyAuthError, normalizeRecoveryEmail, passwordRecoveryRedirect } from "./recovery";

describe("password recovery input and redirect", () => {
  it("trims and normalizes an email without accepting malformed input", () => {
    expect(normalizeRecoveryEmail("  Player.Name@Example.test ")).toEqual({ ok: true, email: "player.name@example.test" });
    expect(normalizeRecoveryEmail("  ")).toEqual({ ok: false, reason: "missing" });
    expect(normalizeRecoveryEmail("person at example")).toEqual({ ok: false, reason: "invalid" });
    expect(normalizeRecoveryEmail("x".repeat(255) + "@example.test")).toEqual({ ok: false, reason: "invalid" });
  });

  it("uses the configured base for local and production callbacks", () => {
    const original = process.env.NEXT_PUBLIC_SITE_URL;
    try {
      vi.stubEnv("NODE_ENV", "development");
      process.env.NEXT_PUBLIC_SITE_URL = "http://localhost:3000";
      expect(passwordRecoveryRedirect()).toBe("http://localhost:3000/auth/callback?next=/login/redefinir-senha");
      vi.stubEnv("NODE_ENV", "production");
      process.env.NEXT_PUBLIC_SITE_URL = "https://cronicas-web-seven.vercel.app";
      expect(passwordRecoveryRedirect()).toBe("https://cronicas-web-seven.vercel.app/auth/callback?next=/login/redefinir-senha");
    } finally {
      if (original === undefined) delete process.env.NEXT_PUBLIC_SITE_URL;
      else process.env.NEXT_PUBLIC_SITE_URL = original;
      vi.unstubAllEnvs();
    }
  });

  it("classifies invalid parameters, rate limits, redirect restrictions, and email restrictions", () => {
    expect(classifyAuthError({ code: "email_address_invalid", status: 400, message: "bad email" }).category).toBe("invalid-parameters");
    expect(classifyAuthError({ code: "over_email_send_rate_limit", status: 429, message: "rate limit" })).toMatchObject({ category: "rate-limited", httpStatus: 429 });
    expect(classifyAuthError({ code: "redirect_to_not_allowed", status: 400, message: "redirect rejected" }).category).toBe("redirect-configuration");
    expect(classifyAuthError({ code: "email_address_not_authorized", status: 400, message: "email restricted" }).category).toBe("email-restriction");
  });

  it("never returns the raw technical message in diagnostic data", () => {
    const result = classifyAuthError({
      code: "opaque_code",
      status: 400,
      message: "Failed for private.user@example.test with token abcdef1234567890",
    });
    expect(result).toMatchObject({ category: "unclassified-auth-error", errorCode: "opaque_code", httpStatus: 400 });
    expect(result.technicalMessage).not.toContain("private.user@example.test");
    expect(result.technicalMessage).not.toContain("abcdef1234567890");
  });
});
