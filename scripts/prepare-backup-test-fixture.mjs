import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { createClient } from "@supabase/supabase-js";

const text = await readFile(new URL("../.env.test.local", import.meta.url), "utf8");
const env = {};
for (const raw of text.split(/\r?\n/)) {
  const line = raw.trim();
  if (!line || line.startsWith("#")) continue;
  const match = /^([A-Z0-9_]+)\s*=\s*(.*?)\s*$/.exec(line);
  if (!match) throw new Error("Invalid test environment format; values were not displayed.");
  const value = match[2];
  env[match[1]] = value.length >= 2 && ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'")))
    ? value.slice(1, -1)
    : value;
}

const ref = env.SUPABASE_TEST_PROJECT_REF;
const url = new URL(env.SUPABASE_TEST_URL ?? "");
if (!ref || url.hostname !== `${ref}.supabase.co` || url.pathname !== "/" || url.search || url.hash || ref === "ksmszqvdycicrrgkadkd" || env.SUPABASE_PRODUCTION_PROJECT_REF !== "ksmszqvdycicrrgkadkd") {
  throw new Error("Test-only project guard failed; no fixture was created.");
}
const master = createClient(env.SUPABASE_TEST_URL, env.SUPABASE_TEST_PUBLISHABLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});
const player = createClient(env.SUPABASE_TEST_URL, env.SUPABASE_TEST_PUBLISHABLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});
const masterLogin = await master.auth.signInWithPassword({ email: env.SUPABASE_TEST_MASTER_EMAIL, password: env.SUPABASE_TEST_MASTER_PASSWORD });
const playerLogin = await player.auth.signInWithPassword({ email: env.SUPABASE_TEST_PLAYER_EMAIL, password: env.SUPABASE_TEST_PLAYER_PASSWORD });
if (masterLogin.error || !masterLogin.data.user || playerLogin.error || !playerLogin.data.user) throw new Error("Could not authenticate the configured fictitious test accounts.");

const prefix = `integration-backup-${crypto.randomUUID()}`;
const save = await master.rpc("save_character_bundle", {
  p_character_id: null,
  p_character: {
    name: `${prefix}-pj`,
    age: "29",
    character_type: "pj",
    status: "rascunho",
    player_id: playerLogin.data.user.id,
    mechanical_data: { attributes: { fisico: "manual-test", agilidade: "", mente: "", alma: "" } },
  },
  p_player_data: {
    appearance: "Fictional backup restoration fixture.",
    history: "Synthetic text created only for isolated restore verification.",
    pv: "0", pv_max: "4", pe: "0", pe_max: "3", pm: "0", pm_max: "2",
  },
  p_items: [{ item_name: "fixture-item", details: "fictional", quantity: "1", is_equipped: false, durability_current: "0", durability_max: "1" }],
  p_conditions: [{ condition_name: "fixture-condition", intensity: "1", details: "fictional" }],
  p_gm_notes: ["Private fictional restore fixture note."],
  p_expected_version: 0,
});
const fixture = Array.isArray(save.data) ? save.data[0] : null;
if (save.error || typeof fixture?.character_id !== "string") throw new Error(`Could not create fictional backup fixture (code ${save.error?.code ?? "missing-rpc-result"}).`);

const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aWmcAAAAASUVORK5CYII=", "base64");
const uploaded = await master.storage.from("character-portraits").upload(
  `${fixture.character_id}/portrait`,
  png,
  { contentType: "image/png", upsert: true },
);
if (uploaded.error) throw new Error("Could not upload fictional test portrait for backup verification.");
const path = await master.from("character_player_data")
  .update({ portrait_path: `${fixture.character_id}/portrait` })
  .eq("character_id", fixture.character_id);
if (path.error) throw new Error("Could not save the fictional portrait path for backup verification.");

await master.auth.signOut();
await player.auth.signOut();
if (process.env.SUPABASE_TEST_FIXTURE_ID_FILE) {
  const path = process.env.SUPABASE_TEST_FIXTURE_ID_FILE;
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, fixture.character_id, { flag: "wx" });
}
console.log("Created one fictional PJ, related test rows, one private note, and one small portrait in the isolated test project.");
