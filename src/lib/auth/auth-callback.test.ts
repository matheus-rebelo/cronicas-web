import { describe, expect, it } from "vitest";
import { authCallbackDestination, readAuthCallbackCredential } from "./auth-callback";

describe("auth invite and recovery callback parsing", () => {
  it("accepts PKCE codes and Supabase invite/recovery token hashes", () => {
    expect(readAuthCallbackCredential(new URLSearchParams("code=pkce-code"))).toEqual({ kind: "code", code: "pkce-code" });
    expect(readAuthCallbackCredential(new URLSearchParams("token_hash=invite-hash&type=invite"))).toEqual({ kind: "email-token", tokenHash: "invite-hash", type: "invite" });
    expect(readAuthCallbackCredential(new URLSearchParams("token_hash=recovery-hash&type=recovery"))).toEqual({ kind: "email-token", tokenHash: "recovery-hash", type: "recovery" });
  });

  it("rejects unsupported token types and only redirects to the fixed password setup path", () => {
    expect(readAuthCallbackCredential(new URLSearchParams("token_hash=hash&type=magiclink"))).toBeNull();
    expect(authCallbackDestination("/login/redefinir-senha")).toBe("/login/redefinir-senha");
    expect(authCallbackDestination("https://attacker.example")).toBe("/login");
  });
});
