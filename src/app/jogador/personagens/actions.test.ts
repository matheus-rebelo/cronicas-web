import { beforeEach, describe, expect, it, vi } from "vitest";
import { emptyCharacterEditorValue } from "@/types/characters";

const mocks = vi.hoisted(() => ({
  requireRole: vi.fn(),
  rpc: vi.fn(),
  log: vi.fn(),
  revalidatePath: vi.fn(),
  linkedCharacter: vi.fn(),
}));

vi.mock("@/lib/auth/profile", () => ({ requireRole: mocks.requireRole }));
vi.mock("@/lib/auth/auth-diagnostics", () => ({ logAuthDiagnostic: mocks.log }));
vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn(async () => ({
    from: vi.fn(() => ({
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      maybeSingle: mocks.linkedCharacter,
    })),
    rpc: mocks.rpc,
  })),
}));
vi.mock("next/cache", () => ({ revalidatePath: mocks.revalidatePath }));

import { savePlayerCharacter } from "./actions";

const playerId = "22222222-2222-4222-8222-222222222222";
const characterId = "33333333-3333-4333-8333-333333333333";

describe("player character save action", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.requireRole.mockResolvedValue({ id: playerId, role: "jogador" });
    mocks.linkedCharacter.mockResolvedValue({ data: { id: characterId, character_type: "pj", player_id: playerId }, error: null });
    mocks.rpc.mockResolvedValue({ data: [{ character_id: characterId, version: 3 }], error: null });
  });

  function input() {
    return {
      id: characterId,
      version: 2,
      data: {
        name: "Nome editado",
        age: "41",
        mechanics: {
          ...emptyCharacterEditorValue.mechanics,
          attributes: { ...emptyCharacterEditorValue.mechanics.attributes, fisico: "d12" },
          origin: "origem editada",
          languages: { imperialKnown: true, nativeDialect: "caenori", additionalLanguages: ["fanari"] },
        },
        playerData: {
          ...emptyCharacterEditorValue.playerData,
          realmOrigin: "tentativa de alteração",
          resources: {
            ...emptyCharacterEditorValue.playerData.resources,
            pv: "0", pvMax: "999", pe: "4", peMax: "999", pm: "0", pmMax: "999",
            moral: "tentativa de alteração", modifiers: "tentativa de alteração", copper: "0",
          },
        },
        items: [{ itemName: "espada", details: "", category: "", section: "weapons", quantity: "0", isEquipped: false, durabilityCurrent: "0", durabilityMax: "10" }],
        conditions: [{ conditionName: "sangrando", intensity: "2", details: "manual" }],
      },
    };
  }

  it("checks current ownership and sends all authorized manual fields to the RPC", async () => {
    const result = await savePlayerCharacter(input());
    expect(result).toEqual({ ok: true, id: characterId, version: 3 });
    expect(mocks.rpc).toHaveBeenCalledWith("save_character_bundle", expect.objectContaining({
      p_character_id: characterId,
      p_expected_version: 2,
      p_character: expect.objectContaining({
        name: "Nome editado",
        age: "41",
        mechanical_data: expect.objectContaining({
          attributes: expect.objectContaining({ fisico: "d12" }),
          origin: "origem editada",
          languages: { imperialKnown: true, nativeDialect: "caenori", additionalLanguages: ["fanari"] },
        }),
      }),
      p_player_data: expect.objectContaining({
        appearance: "",
        realm_origin: "tentativa de alteração",
        moral: "tentativa de alteração", modifiers: "tentativa de alteração",
        pv: "0", pv_max: "999", pe: "4", pe_max: "999", pm: "0", pm_max: "999", copper: "0",
      }),
      p_items: [{ item_name: "espada", details: expect.any(String), quantity: "0", is_equipped: false, durability_current: "0", durability_max: "10" }],
      p_conditions: [{ condition_name: "sangrando", intensity: "2", details: "manual" }],
      p_gm_notes: null,
    }));
    expect(mocks.revalidatePath).toHaveBeenCalledWith(`/mestre/personagens/${characterId}`);
  });

  it("rejects a character no longer linked to this player before invoking the RPC", async () => {
    mocks.linkedCharacter.mockResolvedValueOnce({ data: { id: characterId, character_type: "pj", player_id: null }, error: null });
    await expect(savePlayerCharacter(input())).resolves.toMatchObject({ ok: false, error: expect.stringContaining("não está mais vinculada") });
    expect(mocks.rpc).not.toHaveBeenCalled();
  });

  it("logs a sanitized RPC failure and returns a user-facing error", async () => {
    mocks.rpc.mockResolvedValueOnce({ data: null, error: { code: "42501", status: 403, message: "permission denied" } });
    await expect(savePlayerCharacter(input())).resolves.toMatchObject({ ok: false, error: expect.stringContaining("Não foi possível salvar") });
    expect(mocks.log).toHaveBeenCalledWith(expect.objectContaining({
      stage: "save-player-bundle-rpc",
      flow: "save-player-character",
      error: expect.objectContaining({ code: "42501", status: 403 }),
    }));
  });

  it("returns a conflict without treating stale local data as saved", async () => {
    mocks.rpc.mockResolvedValueOnce({ data: null, error: { code: "40001", status: 400, message: "Character version conflict" } });
    await expect(savePlayerCharacter(input())).resolves.toMatchObject({ ok: false, conflict: true, error: expect.stringContaining("Outra sessão alterou") });
  });
});
