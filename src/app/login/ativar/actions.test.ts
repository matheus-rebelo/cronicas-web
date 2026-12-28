import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getCurrentProfile: vi.fn(),
  getUserById: vi.fn(),
  updateUserById: vi.fn(),
  updateUser: vi.fn(),
  ownProfile: vi.fn(),
  redirect: vi.fn(),
  revalidatePath: vi.fn(),
  log: vi.fn(),
}));

vi.mock("@/lib/auth/profile", () => ({ getCurrentProfile: mocks.getCurrentProfile }));
vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: vi.fn(() => ({ auth: { admin: { getUserById: mocks.getUserById, updateUserById: mocks.updateUserById } } })),
}));
vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn(async () => ({
    auth: { updateUser: mocks.updateUser },
    from: vi.fn(() => ({ select: vi.fn(() => ({ eq: vi.fn(() => ({ maybeSingle: mocks.ownProfile })) })) })),
  })),
}));
vi.mock("@/lib/auth/auth-diagnostics", () => ({ logAuthDiagnostic: mocks.log }));
vi.mock("next/cache", () => ({ revalidatePath: mocks.revalidatePath }));
vi.mock("next/navigation", () => ({ redirect: mocks.redirect }));

import { activatePlayerAccountAction } from "./actions";

const playerId = "22222222-2222-4222-8222-222222222222";

describe("initial player activation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getCurrentProfile.mockResolvedValue({ id: playerId, role: "jogador" });
    mocks.getUserById.mockResolvedValue({ data: { user: { id: playerId, app_metadata: {
      erberus_account_status: "pending",
      erberus_activation_verified_at: new Date().toISOString(),
    } } }, error: null });
    mocks.ownProfile.mockResolvedValue({ data: { id: playerId, role: "jogador" }, error: null });
    mocks.updateUser.mockResolvedValue({ data: { user: { id: playerId } }, error: null });
    mocks.updateUserById.mockImplementation(async (id, attributes) => ({ data: { user: { id, app_metadata: attributes.app_metadata } }, error: null }));
    mocks.redirect.mockImplementation((path) => { throw new Error(`redirect:${path}`); });
  });

  function form(displayName = "Jogador Novo", password = "test-password") {
    const data = new FormData();
    data.set("displayName", displayName);
    data.set("password", password);
    data.set("confirmation", password);
    return data;
  }

  it("updates the verified existing Auth identity and marks only its activation metadata", async () => {
    await expect(activatePlayerAccountAction({ error: null }, form())).rejects.toThrow("redirect:/jogador");
    expect(mocks.updateUser).toHaveBeenCalledWith({ password: "test-password", data: { display_name: "Jogador Novo" } });
    expect(mocks.updateUserById).toHaveBeenCalledWith(playerId, expect.objectContaining({
      app_metadata: expect.objectContaining({ erberus_account_status: "active" }),
    }));
    expect(mocks.redirect).toHaveBeenCalledWith("/jogador");
  });

  it("rejects a master session and mismatched Auth/profile IDs", async () => {
    mocks.getCurrentProfile.mockResolvedValueOnce({ id: playerId, role: "mestre" });
    await expect(activatePlayerAccountAction({ error: null }, form())).resolves.toMatchObject({ error: expect.any(String) });
    expect(mocks.updateUser).not.toHaveBeenCalled();

    mocks.getCurrentProfile.mockResolvedValueOnce({ id: playerId, role: "jogador" });
    mocks.getUserById.mockResolvedValueOnce({ data: { user: { id: "33333333-3333-4333-8333-333333333333", app_metadata: { erberus_account_status: "pending" } } }, error: null });
    await expect(activatePlayerAccountAction({ error: null }, form())).resolves.toMatchObject({ error: expect.any(String) });
    expect(mocks.updateUser).not.toHaveBeenCalled();
  });

  it("rejects invalid confirmation before any Supabase mutation", async () => {
    const data = form();
    data.set("confirmation", "different-password");
    await expect(activatePlayerAccountAction({ error: null }, data)).resolves.toEqual({ error: "As senhas não coincidem." });
    expect(mocks.getCurrentProfile).not.toHaveBeenCalled();
    expect(mocks.updateUser).not.toHaveBeenCalled();
  });
});
