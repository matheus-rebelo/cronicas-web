import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  requireRole: vi.fn(),
  from: vi.fn(),
  maybeSingle: vi.fn(),
  getUserById: vi.fn(),
  deleteUser: vi.fn(),
  inviteUserByEmail: vi.fn(),
  updateUserById: vi.fn(),
  resetPasswordForEmail: vi.fn(),
  log: vi.fn(),
  revalidatePath: vi.fn(),
}));

vi.mock("@/lib/auth/profile", () => ({ requireRole: mocks.requireRole }));
vi.mock("@/lib/supabase/server", () => ({ createClient: vi.fn(async () => ({ from: mocks.from })) }));
vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: vi.fn(() => ({
    auth: {
      admin: {
        getUserById: mocks.getUserById,
        deleteUser: mocks.deleteUser,
        inviteUserByEmail: mocks.inviteUserByEmail,
        updateUserById: mocks.updateUserById,
      },
      resetPasswordForEmail: mocks.resetPasswordForEmail,
    },
  })),
}));
vi.mock("@/lib/auth/auth-diagnostics", () => ({ logAuthDiagnostic: mocks.log }));
vi.mock("next/cache", () => ({ revalidatePath: mocks.revalidatePath }));

import {
  invitePlayerAction,
  resendPlayerActivationAction,
  revokePlayerAccessAction,
  sendPlayerPasswordRecoveryAction,
  updatePlayerDisplayNameAction,
} from "./actions";

const masterId = "11111111-1111-4111-8111-111111111111";
const playerId = "22222222-2222-4222-8222-222222222222";
const originalSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;

describe("player access revocation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.NEXT_PUBLIC_SITE_URL = "https://cronicas-web-seven.vercel.app";
    mocks.requireRole.mockResolvedValue({ id: masterId, role: "mestre" });
    mocks.from.mockReturnValue({
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      maybeSingle: mocks.maybeSingle,
    });
    mocks.maybeSingle.mockResolvedValue({ data: { id: playerId, role: "jogador" }, error: null });
    mocks.getUserById
      .mockResolvedValueOnce({ data: { user: { id: playerId } }, error: null })
      .mockResolvedValueOnce({ data: { user: null }, error: { code: "user_not_found", status: 404 } });
    mocks.deleteUser.mockResolvedValue({ data: { user: { id: playerId } }, error: null });
    mocks.inviteUserByEmail.mockResolvedValue({ data: { user: { id: playerId, app_metadata: { provider: "email" } } }, error: null });
    mocks.updateUserById.mockImplementation(async (id, attributes) => ({ data: { user: { id, app_metadata: attributes.app_metadata, user_metadata: attributes.user_metadata } }, error: null }));
    mocks.resetPasswordForEmail.mockResolvedValue({ data: {}, error: null });
  });

  afterEach(() => {
    if (originalSiteUrl === undefined) delete process.env.NEXT_PUBLIC_SITE_URL;
    else process.env.NEXT_PUBLIC_SITE_URL = originalSiteUrl;
  });

  it("queries profiles with the authenticated master client and confirms Auth deletion", async () => {
    const result = await revokePlayerAccessAction(playerId.toUpperCase());
    expect(result).toEqual({ message: expect.stringContaining("Acesso revogado"), error: null });
    expect(mocks.from).toHaveBeenCalledWith("profiles");
    expect(mocks.deleteUser).toHaveBeenCalledWith(playerId);
    expect(mocks.getUserById).toHaveBeenNthCalledWith(1, playerId);
    expect(mocks.getUserById).toHaveBeenNthCalledWith(2, playerId);
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/mestre/jogadores");
  });

  it("does not call Auth Admin when the UUID is malformed, is the master, or has no player profile", async () => {
    await expect(revokePlayerAccessAction("not-a-uuid")).resolves.toMatchObject({ error: expect.any(String) });
    await expect(revokePlayerAccessAction(masterId)).resolves.toMatchObject({ error: expect.any(String) });
    mocks.maybeSingle.mockResolvedValueOnce({ data: null, error: null });
    await expect(revokePlayerAccessAction(playerId)).resolves.toMatchObject({ error: expect.stringContaining("perfil") });
    expect(mocks.deleteUser).not.toHaveBeenCalled();
  });

  it("protects a master profile even if a caller supplies its UUID", async () => {
    mocks.maybeSingle.mockResolvedValueOnce({ data: { id: playerId, role: "mestre" }, error: null });
    await expect(revokePlayerAccessAction(playerId)).resolves.toMatchObject({ error: expect.stringContaining("perfil de jogador") });
    expect(mocks.deleteUser).not.toHaveBeenCalled();
  });

  it("does not claim success when Auth deletion cannot be confirmed", async () => {
    mocks.getUserById.mockReset();
    mocks.getUserById
      .mockResolvedValueOnce({ data: { user: { id: playerId } }, error: null })
      .mockResolvedValueOnce({ data: { user: { id: playerId } }, error: null });
    const result = await revokePlayerAccessAction(playerId);
    expect(result.error).toContain("não pôde ser confirmado");
    expect(result.message).toBeNull();
  });

  it("sends a new invite and records pending status without assigning a role", async () => {
    const form = new FormData();
    form.set("email", "new.player@example.test");
    form.set("displayName", "Novo Jogador");
    const result = await invitePlayerAction({ message: null, error: null }, form);
    expect(result.message).toContain("Convite enviado");
    expect(mocks.inviteUserByEmail).toHaveBeenCalledWith("new.player@example.test", expect.objectContaining({
      redirectTo: "https://cronicas-web-seven.vercel.app/auth/callback?next=/login/ativar",
      data: { display_name: "Novo Jogador" },
    }));
    expect(mocks.updateUserById).toHaveBeenCalledWith(playerId, expect.objectContaining({
      app_metadata: expect.objectContaining({ erberus_account_status: "pending" }),
    }));
  });

  it("resends an activation email through Auth recovery for an existing account", async () => {
    mocks.getUserById.mockReset().mockResolvedValueOnce({ data: { user: { id: playerId, email: "pending@example.test", app_metadata: {} } }, error: null });
    const result = await resendPlayerActivationAction(playerId);
    expect(result.message).toContain("Novo link seguro de ativação");
    expect(mocks.resetPasswordForEmail).toHaveBeenCalledWith("pending@example.test", {
      redirectTo: "https://cronicas-web-seven.vercel.app/auth/callback?next=/login/ativar",
    });
    expect(mocks.deleteUser).not.toHaveBeenCalled();
  });

  it("sends password recovery only for a status-confirmed active player", async () => {
    mocks.getUserById.mockReset().mockResolvedValueOnce({ data: { user: { id: playerId, email: "active@example.test", app_metadata: { erberus_account_status: "active" } } }, error: null });
    const result = await sendPlayerPasswordRecoveryAction(playerId);
    expect(result.message).toContain("Instruções de recuperação");
    expect(mocks.resetPasswordForEmail).toHaveBeenCalledWith("active@example.test", {
      redirectTo: "https://cronicas-web-seven.vercel.app/auth/callback?next=/login/redefinir-senha",
    });
  });

  it("updates only user_metadata for an authorized player and preserves other metadata", async () => {
    mocks.getUserById.mockReset().mockResolvedValueOnce({ data: { user: {
      id: playerId,
      user_metadata: { display_name: "Antes", preferred_language: "pt" },
      app_metadata: { provider: "email", erberus_account_status: "active" },
    } }, error: null });
    const result = await updatePlayerDisplayNameAction({ playerId, displayName: "  Novo Nome  " });
    expect(result).toEqual({ message: "Nome de exibição atualizado.", error: null });
    expect(mocks.updateUserById).toHaveBeenCalledWith(playerId, {
      user_metadata: { display_name: "Novo Nome", preferred_language: "pt" },
    });
  });
});
