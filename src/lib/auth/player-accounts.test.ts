import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  requireRole: vi.fn(),
  createClient: vi.fn(),
  createAdminClient: vi.fn(),
  listUsers: vi.fn(),
  log: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/auth/profile", () => ({ requireRole: mocks.requireRole }));
vi.mock("@/lib/supabase/server", () => ({ createClient: mocks.createClient }));
vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: mocks.createAdminClient }));
vi.mock("@/lib/auth/auth-diagnostics", () => ({ logAuthDiagnostic: mocks.log }));

import { listMasterPlayerAccounts } from "./player-accounts";

const pendingId = "22222222-2222-4222-8222-222222222222";
const activeId = "33333333-3333-4333-8333-333333333333";
const legacyId = "44444444-4444-4444-8444-444444444444";
const orphanId = "55555555-5555-4555-8555-555555555555";
const awaitingId = "77777777-7777-4777-8777-777777777777";

describe("master player-account list", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.requireRole.mockResolvedValue({ id: "11111111-1111-4111-8111-111111111111", role: "mestre" });
    mocks.createClient.mockResolvedValue({
      from: vi.fn(() => ({ select: vi.fn(async () => ({
        data: [
          { id: pendingId, role: "jogador" },
          { id: activeId, role: "jogador" },
          { id: legacyId, role: "jogador" },
          { id: awaitingId, role: "jogador" },
          { id: "66666666-6666-4666-8666-666666666666", role: "mestre" },
        ],
        error: null,
      })) })),
    });
    mocks.listUsers.mockResolvedValue({ data: { users: [
      { id: pendingId, email: "pending@example.test", user_metadata: { display_name: "Pendente" }, app_metadata: { erberus_account_status: "pending" } },
      { id: activeId, email: "active@example.test", user_metadata: { display_name: "Ativo" }, app_metadata: { erberus_account_status: "active" } },
      { id: legacyId, email: "legacy@example.test", invited_at: "2026-01-01T00:00:00Z", last_sign_in_at: "2026-01-02T00:00:00Z", email_confirmed_at: "2026-01-02T00:00:00Z", user_metadata: {}, app_metadata: {} },
      { id: awaitingId, email: "awaiting@example.test", invited_at: "2026-01-01T00:00:00Z", last_sign_in_at: null, user_metadata: {}, app_metadata: {} },
      { id: orphanId, email: "orphan@example.test", invited_at: "2026-01-01T00:00:00Z", user_metadata: {}, app_metadata: {} },
    ] }, error: null });
    mocks.createAdminClient.mockReturnValue({ auth: { admin: { listUsers: mocks.listUsers } } });
  });

  it("distinguishes pending, active, awaiting legacy activation, and inconsistent records", async () => {
    const accounts = await listMasterPlayerAccounts();
    expect(accounts.map(({ id, status, profilePresent }) => [id, status, profilePresent])).toEqual([
      [activeId, "active", true],
      [awaitingId, "awaiting-activation", true],
      [legacyId, "inconsistent", true],
      [orphanId, "inconsistent", false],
      [pendingId, "pending", true],
    ]);
    expect(accounts.find((account) => account.id === legacyId)?.email).toBe("legacy@example.test");
    expect(mocks.listUsers).toHaveBeenCalledWith({ page: 1, perPage: 1000 });
  });
});
