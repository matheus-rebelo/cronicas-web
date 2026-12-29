import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const explicitlyEnabled = process.env.CRONICAS_ALLOW_SUPABASE_INTEGRATION_TESTS === "YES_USE_DEDICATED_TEST_PROJECT";
const testServiceRoleKey = process.env.SUPABASE_TEST_SERVICE_ROLE_KEY;

describe.skipIf(!explicitlyEnabled)("character persistence and RLS (dedicated Supabase test project)", () => {
  let master: SupabaseClient;
  let player: SupabaseClient;
  let transferPlayer: SupabaseClient | null = null;
  let playerId = "";
  let transferPlayerId = "";
  let pjId = "";
  let npcId = "";
  let unlinkedPjId = "";

  async function readCharacterVersion(id: string) {
    const result = await master.from("characters").select("version").eq("id", id).single();
    if (result.error) throw new Error("Unable to read isolated fixture version.");
    return result.data.version as number;
  }

  beforeAll(async () => {
    const url = process.env.SUPABASE_TEST_URL;
    const publishableKey = process.env.SUPABASE_TEST_PUBLISHABLE_KEY;
    const masterEmail = process.env.SUPABASE_TEST_MASTER_EMAIL;
    const masterPassword = process.env.SUPABASE_TEST_MASTER_PASSWORD;
    const playerEmail = process.env.SUPABASE_TEST_PLAYER_EMAIL;
    const playerPassword = process.env.SUPABASE_TEST_PLAYER_PASSWORD;

    if (!url || !publishableKey || !masterEmail || !masterPassword || !playerEmail || !playerPassword) {
      throw new Error("Dedicated Supabase test project and master/player test credentials are required.");
    }

    master = createClient(url, publishableKey, { auth: { persistSession: false, autoRefreshToken: false } });
    player = createClient(url, publishableKey, { auth: { persistSession: false, autoRefreshToken: false } });

    const masterLogin = await master.auth.signInWithPassword({ email: masterEmail, password: masterPassword });
    const playerLogin = await player.auth.signInWithPassword({ email: playerEmail, password: playerPassword });
    if (masterLogin.error || playerLogin.error || !masterLogin.data.user || !playerLogin.data.user) {
      throw new Error("Unable to sign in the dedicated integration test accounts.");
    }

    const profile = await master.from("profiles").select("id, role").eq("id", playerLogin.data.user.id).single();
    if (profile.error || profile.data.role !== "jogador") throw new Error("The player test account must have the jogador profile.");
    playerId = profile.data.id;

    const transferEmail = process.env.SUPABASE_TEST_SECOND_PLAYER_EMAIL;
    const transferPassword = process.env.SUPABASE_TEST_SECOND_PLAYER_PASSWORD;
    if (transferEmail && transferPassword) {
      transferPlayer = createClient(url, publishableKey, { auth: { persistSession: false, autoRefreshToken: false } });
      const transferLogin = await transferPlayer.auth.signInWithPassword({ email: transferEmail, password: transferPassword });
      if (transferLogin.error || !transferLogin.data.user) throw new Error("Unable to sign in the dedicated transfer test account.");
      const transferProfile = await master.from("profiles").select("id, role").eq("id", transferLogin.data.user.id).single();
      if (transferProfile.error || transferProfile.data.role !== "jogador") throw new Error("The transfer test account must have the jogador profile.");
      transferPlayerId = transferProfile.data.id;
    }

    const createCharacter = async (characterType: "pj" | "npc", linkedPlayerId: string | null) => {
      const result = await master.rpc("save_character_bundle", {
        p_character_id: null,
        p_character: {
          name: `integration-${crypto.randomUUID()}`,
          age: "manual",
          character_type: characterType,
          status: "rascunho",
          player_id: linkedPlayerId,
          mechanical_data: {
            attributes: { fisico: "manual" },
            trainingAbilities: [{ track: "artista", name: "chamativo" }, { track: "lutador", name: "combo-de-golpes" }],
            languages: { imperialKnown: true, nativeDialect: "caenori", additionalLanguages: ["galanor", "idioma-personalizado"] },
          },
        },
        p_player_data: { appearance: "initial test", pv: "manual", pv_max: "manual max" },
        p_items: [{ item_name: "espada-longa", details: "manual inventory note", quantity: "1", is_equipped: true, durability_current: "0", durability_max: "0" }],
        p_conditions: [{ condition_name: "sangrando", intensity: "1", details: "manual condition note" }],
        p_gm_notes: ["private integration note"],
        p_expected_version: 0,
      });
      const saved = Array.isArray(result.data) ? result.data[0] as { character_id?: unknown } | undefined : undefined;
      if (result.error || typeof saved?.character_id !== "string") {
        throw new Error(`Unable to create integration fixture (code ${result.error?.code ?? "missing-rpc-result"}).`);
      }
      return saved.character_id;
    };

    pjId = await createCharacter("pj", playerId);
    npcId = await createCharacter("npc", null);
    unlinkedPjId = await createCharacter("pj", null);
  }, 30_000);

  afterAll(async () => {
    if (!master) return;
    await master.storage.from("character-portraits").remove([
      `${pjId}/portrait`, `${npcId}/portrait`, `${unlinkedPjId}/portrait`,
    ].filter((path) => !path.startsWith("/")));
    for (const id of [pjId, npcId, unlinkedPjId]) {
      if (id) await master.from("characters").delete().eq("id", id);
    }
    await master.auth.signOut();
    if (player) await player.auth.signOut();
    if (transferPlayer) await transferPlayer.auth.signOut();
  });

  it("persists a master-created PJ and its related manual values", async () => {
    const { data, error } = await master.from("characters").select("id, name, player_id, mechanical_data").eq("id", pjId).single();
    expect(error).toBeNull();
    expect(data?.id).toBe(pjId);
    expect(data?.player_id).toBe(playerId);
    expect(data?.mechanical_data.trainingAbilities).toEqual([
      { track: "artista", name: "chamativo" },
      { track: "lutador", name: "combo-de-golpes" },
    ]);
    expect(data?.mechanical_data.languages).toEqual({
      imperialKnown: true, nativeDialect: "caenori", additionalLanguages: ["galanor", "idioma-personalizado"],
    });

    const details = await master.from("character_player_data").select("appearance, pv_current, pv_max").eq("character_id", pjId).single();
    expect(details.data?.appearance).toBe("initial test");
    expect(details.data?.pv_current).toBe("manual");
    expect(details.data?.pv_max).toBe("manual max");
    const items = await master.from("character_items").select("item_name, details, quantity, is_equipped, durability_current, durability_max").eq("character_id", pjId).single();
    expect(items.data).toEqual({ item_name: "espada-longa", details: "manual inventory note", quantity: 1, is_equipped: true, durability_current: 0, durability_max: 0 });
    const conditions = await master.from("character_conditions").select("condition_name, intensity, details").eq("character_id", pjId).single();
    expect(conditions.data).toEqual({ condition_name: "sangrando", intensity: "1", details: "manual condition note" });
  });

  it("limits player queries to the linked PJ and hides NPCs and GM notes", async () => {
    const own = await player.from("characters").select("id").eq("id", pjId);
    const npc = await player.from("characters").select("id").eq("id", npcId);
    const unlinked = await player.from("characters").select("id").eq("id", unlinkedPjId);
    const notes = await player.from("gm_notes").select("content").eq("character_id", pjId);
    const notesWrite = await player.from("gm_notes")
      .insert({ character_id: pjId, author_id: playerId, content: "unauthorized integration note" })
      .select("id");

    expect(own.data?.map((row) => row.id)).toEqual([pjId]);
    expect(npc.data).toEqual([]);
    expect(unlinked.data).toEqual([]);
    expect(notes.data).toEqual([]);
    expect(Boolean(notesWrite.error || notesWrite.data?.length === 0)).toBe(true);
  });

  it("increments the parent version for direct authorized related-table writes", async () => {
    const before = await readCharacterVersion(pjId);
    const write = await player.from("character_player_data")
      .update({ appearance: "direct authorized integration edit" })
      .eq("character_id", pjId);
    expect(write.error).toBeNull();
    expect(await readCharacterVersion(pjId)).toBeGreaterThan(before);
  });

  it("authorizes private portrait uploads and signed URLs by linked character", async () => {
    const playerImage = await player.storage.from("character-portraits").upload(
      `${pjId}/portrait`,
      new Blob(["integration image bytes"], { type: "image/png" }),
      { upsert: true, contentType: "image/png" },
    );
    expect(playerImage.error).toBeNull();

    const masterImage = await master.storage.from("character-portraits").upload(
      `${npcId}/portrait`,
      new Blob(["private npc image bytes"], { type: "image/webp" }),
      { upsert: true, contentType: "image/webp" },
    );
    expect(masterImage.error).toBeNull();

    const versionBeforePortraitPath = await readCharacterVersion(pjId);
    const portraitPath = await player.from("character_player_data")
      .update({ portrait_path: `${pjId}/portrait` })
      .eq("character_id", pjId);
    expect(portraitPath.error).toBeNull();
    expect(await readCharacterVersion(pjId)).toBe(versionBeforePortraitPath);

    const ownSignedUrl = await player.storage.from("character-portraits").createSignedUrl(`${pjId}/portrait`, 60);
    const npcSignedUrl = await player.storage.from("character-portraits").createSignedUrl(`${npcId}/portrait`, 60);
    expect(ownSignedUrl.error).toBeNull();
    expect(ownSignedUrl.data?.signedUrl).toBeTruthy();
    expect(npcSignedUrl.data).toBeNull();
  });

  it("revokes player database and Storage access immediately when a PJ is unlinked", async () => {
    const unlinked = await master.from("characters").update({ player_id: null }).eq("id", pjId).eq("character_type", "pj").select("id").single();
    expect(unlinked.error).toBeNull();

    const character = await player.from("characters").select("id").eq("id", pjId);
    const details = await player.from("character_player_data").select("character_id").eq("character_id", pjId);
    const items = await player.from("character_items").select("id").eq("character_id", pjId);
    const portrait = await player.storage.from("character-portraits").createSignedUrl(`${pjId}/portrait`, 60);
    expect(character.data).toEqual([]);
    expect(details.data).toEqual([]);
    expect(items.data).toEqual([]);
    expect(portrait.data).toBeNull();

    const relinked = await master.from("characters").update({ player_id: playerId }).eq("id", pjId).eq("character_type", "pj").select("id").single();
    expect(relinked.error).toBeNull();
    const restored = await player.from("characters").select("id").eq("id", pjId);
    expect(restored.data?.map((row) => row.id)).toEqual([pjId]);
  });

  it.skipIf(!process.env.SUPABASE_TEST_SECOND_PLAYER_EMAIL || !process.env.SUPABASE_TEST_SECOND_PLAYER_PASSWORD)("transfers a PJ and immediately moves database access to the new player", async () => {
    const moved = await master.from("characters").update({ player_id: transferPlayerId }).eq("id", pjId).eq("character_type", "pj").select("id").single();
    expect(moved.error).toBeNull();
    const oldOwner = await player.from("characters").select("id").eq("id", pjId);
    const newOwner = await transferPlayer!.from("characters").select("id").eq("id", pjId);
    const oldData = await player.from("character_player_data").select("character_id").eq("character_id", pjId);
    expect(oldOwner.data).toEqual([]);
    expect(oldData.data).toEqual([]);
    expect(newOwner.data?.map((row) => row.id)).toEqual([pjId]);

    const restored = await master.from("characters").update({ player_id: playerId }).eq("id", pjId).eq("character_type", "pj").select("id").single();
    expect(restored.error).toBeNull();
  });

  it("allows authorized player fields but preserves administrative fields on direct table writes", async () => {
    const saved = await player.rpc("save_character_bundle", {
      p_character_id: pjId,
      p_character: null,
      p_player_data: { appearance: "edited by linked player", pv: "manually edited" },
      p_items: [],
      p_conditions: [],
      p_gm_notes: null,
      p_expected_version: await readCharacterVersion(pjId),
    });
    expect(saved.error).toBeNull();

    const direct = await player.from("characters")
      .update({ character_type: "npc", status: "arquivado", player_id: null })
      .eq("id", pjId)
      .select("character_type, status, player_id")
      .single();
    expect(direct.error).toBeNull();
    expect(direct.data).toEqual({ character_type: "pj", status: "rascunho", player_id: playerId });
    const verifiedLanguages = await master.from("characters").select("mechanical_data").eq("id", pjId).single();
    expect(verifiedLanguages.data?.mechanical_data.languages).toEqual({
      imperialKnown: true, nativeDialect: "caenori", additionalLanguages: ["galanor", "idioma-personalizado"],
    });
  });

  it("accepts only one of two saves based on the same expected version", async () => {
    const expectedVersion = await readCharacterVersion(pjId);
    const attempt = (name: string) => master.rpc("save_character_bundle", {
      p_character_id: pjId,
      p_character: {
        name,
        age: "manual",
        character_type: "pj",
        status: "rascunho",
        player_id: playerId,
        mechanical_data: { attributes: { fisico: name } },
      },
      p_player_data: null,
      p_items: null,
      p_conditions: null,
      p_gm_notes: null,
      p_expected_version: expectedVersion,
    });
    const results = await Promise.all([attempt("concurrent-save-a"), attempt("concurrent-save-b")]);
    expect(results.filter((result) => !result.error)).toHaveLength(1);
    expect(results.filter((result) => result.error?.code === "40001")).toHaveLength(1);
  });

  it("rejects a direct legacy RPC call that omits the expected version", async () => {
    const before = await master.from("characters").select("name, version").eq("id", pjId).single();
    const rejected = await master.rpc("save_character_bundle", {
      p_character_id: pjId,
      p_character: {
        name: "stale legacy write must not apply",
        age: "manual",
        character_type: "pj",
        status: "rascunho",
        player_id: playerId,
        mechanical_data: {},
      },
      p_player_data: null,
      p_items: null,
      p_conditions: null,
      p_gm_notes: null,
    });
    expect(rejected.error?.code).toBe("22023");
    const after = await master.from("characters").select("name, version").eq("id", pjId).single();
    expect(after.data).toEqual(before.data);
  });

  it("persists all player-authorized fields and preserves zero values", async () => {
    const masterSeed = await master.rpc("save_character_bundle", {
      p_character_id: pjId,
      p_character: null,
      p_player_data: {
        realm_origin: "Origem controlada pelo mestre",
        moral: "moral do mestre",
        modifiers: "modificadores do mestre",
        pv: "9", pv_max: "20", pe: "8", pe_max: "18", pm: "7", pm_max: "16",
      },
      p_items: [],
      p_conditions: [],
      p_gm_notes: null,
      p_expected_version: await readCharacterVersion(pjId),
    });
    expect(masterSeed.error).toBeNull();

    const saved = await player.rpc("save_character_bundle", {
      p_character_id: pjId,
      p_character: null,
      p_player_data: {
        appearance: "Aparência editada",
        history: "História editada",
        personality: "Personalidade editada",
        motivations: "Motivações editadas",
        objectives: "Objetivos editados",
        personal_notes: "Anotações do jogador",
        realm_origin: "tentativa de alteração estrutural",
        moral: "tentativa de alterar moral",
        modifiers: "tentativa de alterar modificadores",
        pv: "0", pv_max: "999", pe: "4", pe_max: "999", pm: "0", pm_max: "999",
        copper: "0", silver: "2", gold: "0",
      },
      p_items: [{ item_name: "espada-longa", details: "equipamento atualizado", quantity: "0", is_equipped: false, durability_current: "0", durability_max: "10" }],
      p_conditions: [{ condition_name: "sangrando", intensity: "2", details: "intensidade editada" }],
      p_gm_notes: null,
      p_expected_version: await readCharacterVersion(pjId),
    });
    expect(saved.error).toBeNull();
    expect(saved.data?.[0]?.character_id).toBe(pjId);

    const directProtectedWrite = await player.from("character_player_data")
      .update({ realm_origin: "direct tamper", moral_current: "direct tamper", modifiers: "direct tamper", pv_max: "999" })
      .eq("character_id", pjId)
      .select("character_id")
      .single();
    expect(directProtectedWrite.error).toBeNull();

    const details = await master.from("character_player_data")
      .select("appearance, history, personality, motivations, objectives, personal_notes, realm_origin, moral_current, modifiers, pv_current, pv_max, pe_current, pe_max, pm_current, pm_max, copper, silver, gold")
      .eq("character_id", pjId)
      .single();
    expect(details.data).toMatchObject({
      appearance: "Aparência editada",
      history: "História editada",
      personality: "Personalidade editada",
      motivations: "Motivações editadas",
      objectives: "Objetivos editados",
      personal_notes: "Anotações do jogador",
      realm_origin: "direct tamper",
      moral_current: "direct tamper",
      modifiers: "direct tamper",
      pv_current: "0", pv_max: "999",
      pe_current: "4", pe_max: "999",
      pm_current: "0", pm_max: "999",
      copper: "0", silver: "2", gold: "0",
    });
    const item = await master.from("character_items").select("quantity, is_equipped, durability_current, durability_max").eq("character_id", pjId).single();
    expect(item.data).toEqual({ quantity: 0, is_equipped: false, durability_current: 0, durability_max: 10 });
    const condition = await master.from("character_conditions").select("condition_name, intensity, details").eq("character_id", pjId).single();
    expect(condition.data).toEqual({ condition_name: "sangrando", intensity: "2", details: "intensidade editada" });
  });

  it("rolls back related writes when one part of a bundle fails", async () => {
    const before = await master.from("characters").select("name").eq("id", pjId).single();
    if (before.error) throw new Error("Unable to load integration fixture before rollback test.");
    const beforeDetails = await master.from("character_player_data").select("appearance").eq("character_id", pjId).single();
    if (beforeDetails.error) throw new Error("Unable to load integration detail fixture before rollback test.");

    const failed = await master.rpc("save_character_bundle", {
      p_character_id: pjId,
      p_character: {
        name: "must rollback",
        age: "manual",
        character_type: "pj",
        status: "rascunho",
        player_id: playerId,
        mechanical_data: {},
      },
      p_player_data: { appearance: "must rollback" },
      p_items: [{ quantity: "not-numeric" }],
      p_conditions: [],
      p_gm_notes: null,
      p_expected_version: await readCharacterVersion(pjId),
    });
    expect(failed.error).not.toBeNull();

    const after = await master.from("characters").select("name").eq("id", pjId).single();
    const details = await master.from("character_player_data").select("appearance").eq("character_id", pjId).single();
    expect(after.data?.name).toBe(before.data.name);
    expect(details.data?.appearance).toBe(beforeDetails.data.appearance);
  });

  it("supports master edit and confirmed delete of its isolated fixture", async () => {
    const edited = await master.from("characters").update({ name: "master edit" }).eq("id", pjId).select("id").single();
    expect(edited.error).toBeNull();
    expect(edited.data?.id).toBe(pjId);
  });

  it("allows full-ficha edits on an owned PJ while preserving administrative identity", async () => {
    const saved = await player.rpc("save_character_bundle", {
      p_character_id: pjId,
      p_character: {
        name: "Nome editado pelo jogador",
        age: "idade editada",
        character_type: "npc",
        status: "arquivado",
        player_id: null,
        mechanical_data: {
          attributes: { fisico: "d12", agilidade: "d10", mente: "d8", alma: "d6" },
          ethnicity: "etnia editada",
          origin: "origem editada",
          languages: { imperialKnown: true, nativeDialect: "caenori", additionalLanguages: ["fanari"] },
        },
      },
      p_player_data: {
        appearance: "Aparência editada",
        pv: "0", pv_max: "12", pe: "3", pe_max: "6", pm: "0", pm_max: "9",
        realm_origin: "Reino editado", moral: "5", modifiers: "modificadores editados",
      },
      p_items: [{ item_name: "escudo", details: "editado", quantity: "0", is_equipped: true, durability_current: "0", durability_max: "10" }],
      p_conditions: [{ condition_name: "condição editada", intensity: "2", details: "manual" }],
      p_gm_notes: null,
      p_expected_version: await readCharacterVersion(pjId),
    });
    expect(saved.error).toBeNull();
    expect(saved.data?.[0]?.character_id).toBe(pjId);

    const own = await master.from("characters").select("id, created_by, name, age, character_type, status, player_id, mechanical_data").eq("id", pjId).single();
    expect(own.data).toMatchObject({
      name: "Nome editado pelo jogador",
      age: "idade editada",
      character_type: "pj",
      status: "rascunho",
      player_id: playerId,
      mechanical_data: expect.objectContaining({
        attributes: { fisico: "d12", agilidade: "d10", mente: "d8", alma: "d6" },
        ethnicity: "etnia editada",
        origin: "origem editada",
      }),
    });

    const directOwnEdit = await player.from("characters")
      .update({
        id: crypto.randomUUID(),
        created_by: playerId,
        player_id: null,
        character_type: "npc",
        status: "arquivado",
        created_at: "2000-01-01T00:00:00.000Z",
        name: "Nome editado direto",
        age: "idade direta",
        mechanical_data: { attributes: { fisico: "d4" }, profile: "perfil direto" },
      })
      .eq("id", pjId)
      .select("id, created_by, player_id, character_type, status, created_at, name, age, mechanical_data")
      .single();
    expect(directOwnEdit.error).toBeNull();
    expect(directOwnEdit.data).toMatchObject({
      id: pjId,
      created_by: own.data?.created_by,
      player_id: playerId,
      character_type: "pj",
      status: "rascunho",
      created_at: expect.any(String),
      name: "Nome editado direto",
      age: "idade direta",
      mechanical_data: { attributes: { fisico: "d4" }, profile: "perfil direto" },
    });

    const playerData = await master.from("character_player_data").select("pv_current, pv_max, realm_origin, moral_current, modifiers").eq("character_id", pjId).single();
    expect(playerData.data).toEqual({ pv_current: "0", pv_max: "12", realm_origin: "Reino editado", moral_current: "5", modifiers: "modificadores editados" });

    const other = await player.from("characters").update({ name: "não autorizado" }).eq("id", unlinkedPjId).select("id");
    expect(other.data).toEqual([]);
    const npc = await player.from("characters").update({ name: "não autorizado" }).eq("id", npcId).select("id");
    expect(npc.data).toEqual([]);
  });

  it("allows the master to confirm deletion of the isolated NPC fixture", async () => {
    const deleted = await master.from("characters").delete().eq("id", npcId).select("id").single();
    if (deleted.error || !deleted.data) throw new Error("Unable to delete the isolated integration fixture.");
    expect(deleted.data.id).toBe(npcId);
    npcId = "";
    const missing = await master.from("characters").select("id").eq("id", deleted.data.id).maybeSingle();
    expect(missing.data).toBeNull();
  });

  it.skipIf(!testServiceRoleKey)("revoking a disposable Auth user preserves the ficha and clears its player link", async () => {
    const admin = createClient(process.env.SUPABASE_TEST_URL!, testServiceRoleKey!, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const email = `integration-${crypto.randomUUID()}@example.test`;
    const created = await admin.auth.admin.createUser({
      email,
      password: `Test-${crypto.randomUUID()}-aA9!`,
      email_confirm: true,
    });
    if (created.error || !created.data.user) throw new Error("Unable to create disposable Auth revocation fixture.");
    const disposablePlayerId = created.data.user.id;
    let characterIdToPreserve: string | null = null;
    try {
      const fixture = await master.rpc("save_character_bundle", {
        p_character_id: null,
        p_character: {
          name: `integration-revocation-${crypto.randomUUID()}`,
          age: "manual",
          character_type: "pj",
          status: "rascunho",
          player_id: disposablePlayerId,
          mechanical_data: {},
        },
        p_player_data: { appearance: "preserve-after-revocation" },
        p_items: [],
        p_conditions: [],
        p_gm_notes: null,
        p_expected_version: 0,
      });
      const saved = Array.isArray(fixture.data) ? fixture.data[0] as { character_id?: unknown } | undefined : undefined;
      if (fixture.error || typeof saved?.character_id !== "string") throw new Error("Unable to create disposable character fixture.");
      characterIdToPreserve = saved.character_id;

      const removed = await admin.auth.admin.deleteUser(disposablePlayerId);
      expect(removed.error).toBeNull();
      const preserved = await master.from("characters")
        .select("id, player_id")
        .eq("id", characterIdToPreserve)
        .single();
      expect(preserved.error).toBeNull();
      expect(preserved.data).toEqual({ id: characterIdToPreserve, player_id: null });
      const details = await master.from("character_player_data")
        .select("appearance")
        .eq("character_id", characterIdToPreserve)
        .single();
      expect(details.data?.appearance).toBe("preserve-after-revocation");
    } finally {
      if (characterIdToPreserve) await master.from("characters").delete().eq("id", characterIdToPreserve);
      await admin.auth.admin.deleteUser(disposablePlayerId);
    }
  });
});
