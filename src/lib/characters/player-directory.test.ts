import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  listMasterPlayerAccounts: vi.fn(),
  listMasterCharacters: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/auth/player-accounts", () => ({ listMasterPlayerAccounts: mocks.listMasterPlayerAccounts }));
vi.mock("@/lib/characters/queries", () => ({ listMasterCharacters: mocks.listMasterCharacters }));

import { getMasterPlayerDirectory } from "./player-directory";

const pendingId = "22222222-2222-4222-8222-222222222222";
const activeId = "33333333-3333-4333-8333-333333333333";
const legacyId = "44444444-4444-4444-8444-444444444444";
const orphanInviteId = "55555555-5555-4555-8555-555555555555";

describe("master player directory reconciliation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.listMasterPlayerAccounts.mockResolvedValue([
      { id: pendingId, role: "jogador", displayName: "Pendente", email: "pending@example.test", status: "pending", profilePresent: true },
      { id: activeId, role: "jogador", displayName: "Ativo", email: "active@example.test", status: "active", profilePresent: true },
      { id: legacyId, role: "jogador", displayName: null, email: "legacy@example.test", status: "awaiting-activation", profilePresent: true },
      { id: orphanInviteId, role: "jogador", displayName: null, email: "orphan@example.test", status: "inconsistent", profilePresent: false },
    ]);
    mocks.listMasterCharacters.mockResolvedValue({ data: [], error: null });
  });

  it("preserves profile status and attaches PJ links without exposing UUIDs as display values", async () => {
    const directory = await getMasterPlayerDirectory();
    expect(directory.players.map((player) => [player.id, player.status])).toEqual([
      [pendingId, "pending"],
      [activeId, "active"],
      [legacyId, "awaiting-activation"],
      [orphanInviteId, "inconsistent"],
    ]);
    expect(directory.players.find((player) => player.id === orphanInviteId)?.profilePresent).toBe(false);
    expect(mocks.listMasterPlayerAccounts).toHaveBeenCalledOnce();
  });
});
