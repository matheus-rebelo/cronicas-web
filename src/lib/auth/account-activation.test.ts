import { describe, expect, it } from "vitest";
import {
  buildAccountActivationMetadata,
  hasRecentAccountActivationVerification,
  markAccountActivationVerified,
  readAccountActivationStatus,
} from "./account-activation";

describe("explicit account activation metadata", () => {
  it("distinguishes pending, active, and legacy/inconsistent accounts", () => {
    expect(readAccountActivationStatus({ erberus_account_status: "pending" })).toBe("pending");
    expect(readAccountActivationStatus({ erberus_account_status: "active" })).toBe("active");
    expect(readAccountActivationStatus({ email_verified: true })).toBe("inconsistent");
    expect(readAccountActivationStatus(null)).toBe("inconsistent");
  });

  it("preserves unrelated app metadata while changing only the activation state", () => {
    const pending = buildAccountActivationMetadata({ provider: "email", providers: ["email"] }, "pending");
    expect(pending).toEqual({ provider: "email", providers: ["email"], erberus_account_status: "pending" });
    const active = buildAccountActivationMetadata(pending, "active", "2026-01-01T00:00:00.000Z");
    expect(active).toMatchObject({ provider: "email", erberus_account_status: "active", erberus_activated_at: "2026-01-01T00:00:00.000Z" });
  });

  it("requires a recent server-recorded callback verification, not only a pending account or session", () => {
    const now = Date.parse("2026-12-28T12:00:00.000Z");
    expect(hasRecentAccountActivationVerification({ erberus_account_status: "pending" }, now)).toBe(false);
    expect(hasRecentAccountActivationVerification(markAccountActivationVerified({}, new Date(now - 5 * 60_000).toISOString()), now)).toBe(true);
    expect(hasRecentAccountActivationVerification(markAccountActivationVerified({}, new Date(now - 61 * 60_000).toISOString()), now)).toBe(false);
    expect(hasRecentAccountActivationVerification({ erberus_account_status: "active", erberus_activation_verified_at: new Date(now).toISOString() }, now)).toBe(false);
  });
});
