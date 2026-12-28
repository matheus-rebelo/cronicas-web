import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  requireRole: vi.fn(),
  createClient: vi.fn(),
  createAdminClient: vi.fn(),
  listMasterCharacters: vi.fn(),
  listUsers: vi.fn(),
  log: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/auth/profile", () => ({ requireRole: mocks.requireRole }));
vi.mock("@/lib/characters/queries", () => ({ listMasterCharacters: mocks.listMasterCharacters }));
vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: mocks.createAdminClient }));
vi.mock("@/lib/supabase/server", () => ({ createClient: mocks.createClient }));
vi.mock("@/lib/auth/auth-diagnostics", () => ({ logAuthDiagnostic: mocks.log }));

import { getMasterPlayerDirectory } from "./player-directory";

const masterId = "11111111-1111-4111-8111-111111111111";
const pendingId = "22222222-2222-4222-8222-222222222222";
const activeId = "33333333-3333-4333-8333-333333333333";
const legacyId = "44444444-4444-4444-8444-444444444444";
const orphanInviteId = "55555555-5555-4555-8555-555555555555";

describe("master player directory reconciliation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.requireRole.mockResolvedValue({ id: masterId, role: "mestre" });
    mocks.createClient.mockResolvedValue({
      from: vi.fn(() => ({ select: vi.fn(async () => ({
        data: [
          { id: masterId, role: "mestre" },
          { id: pendingId, role: "jogador" },
          { id: activeId, role: "jogador" },
          { id: legacyId, role: "jogador" },
        ],
        error: null,
      })) })),
    });
    mocks.listMasterCharacters.mockResolvedValue({ data: [], error: null });
    mocks.listUsers.mockResolvedValue({ data: { users: [
      { id: pendingId, email: "pending@example.test", user_metadata: { display_name: "Pendente" }, app_metadata: { erberus_account_status: "pending" } },
      { id: activeId, email: "active@example.test", user_metadata: { display_name: "Ativo" }, app_metadata: { erberus_account_status: "active" } },
      { id: legacyId, email: "legacy@example.test", email_confirmed_at: "2026-01-01T00:00:00Z", user_metadata: {}, app_metadata: {} },
      { id: orphanInviteId, email: "orphan@example.test", invited_at: "2026-01-01T00:00:00Z", user_metadata: {}, app_metadata: {} },
    ] }, error: null });
    mocks.createAdminClient.mockReturnValue({ auth: { admin: { listUsers: mocks.listUsers } } });
  });

  it("uses Auth Admin only for Auth users and derives account status from explicit activation metadata", async () => {
    const directory = await getMasterPlayerDirectory();
    expect(directory.players.map((player) => [player.id, player.status])).toEqual([
      [activeId, "active"],
      [legacyId, "inconsistent"],
      [orphanInviteId, "inconsistent"],
      [pendingId, "pending"],
    ]);
    expect(mocks.createClient).toHaveBeenCalledOnce();
    expect(mocks.listUsers).toHaveBeenCalledWith({ page: 1, perPage: 1000 });
    expect(mocks.log).toHaveBeenCalledWith(expect.objectContaining({ flow: "player-account-integrity", knownFailure: "account-inconsistency" }));
  });
});
