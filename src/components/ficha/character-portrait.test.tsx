// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const mocks = vi.hoisted(() => ({
  checkAccess: vi.fn(),
  savePortrait: vi.fn(),
  claims: vi.fn(),
  upload: vi.fn(),
}));

vi.mock("@/app/personagens/actions", () => ({
  checkCharacterPortraitAccess: mocks.checkAccess,
  saveCharacterPortrait: mocks.savePortrait,
}));
vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({
    auth: { getClaims: mocks.claims },
    storage: { from: () => ({ upload: mocks.upload, remove: vi.fn() }) },
  }),
}));

import { CharacterPortrait } from "./character-portrait";

const playerId = "22222222-2222-4222-8222-222222222222";
const characterId = "33333333-3333-4333-8333-333333333333";

describe("player portrait editing interaction", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.checkAccess.mockResolvedValue({ ok: true, profileId: playerId });
    mocks.claims.mockResolvedValue({ data: { claims: { sub: playerId } }, error: null });
    mocks.upload.mockResolvedValue({ error: null });
    mocks.savePortrait.mockResolvedValue({ ok: true, id: characterId });
    vi.stubGlobal("URL", {
      ...URL,
      createObjectURL: vi.fn(() => "blob:test-portrait"),
      revokeObjectURL: vi.fn(),
    });
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("uploads and saves a selected portrait through the authenticated player actions", async () => {
    const user = userEvent.setup();
    render(<CharacterPortrait
      characterId={characterId}
      path={null}
      signedUrl={null}
      characterName="PJ vinculado"
      ethnicity="Etnias"
      realmOfFormation="Reino manual"
      level="1"
    />);

    const input = document.querySelector<HTMLInputElement>('input[type="file"]');
    expect(input).not.toBeNull();
    const png = new File([new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])], "retrato.png", { type: "image/png" });
    await user.upload(input!, png);

    await waitFor(() => expect(mocks.savePortrait).toHaveBeenCalledWith({ id: characterId, path: `${characterId}/portrait` }));
    expect(mocks.upload).toHaveBeenCalledOnce();
    expect(mocks.checkAccess).toHaveBeenCalledWith(characterId);
    expect(screen.getByRole("status").textContent).toContain("Retrato salvo");
  });
});
