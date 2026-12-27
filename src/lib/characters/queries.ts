import { createClient } from "@/lib/supabase/server";
import type { UserRole } from "@/lib/auth/profile";
import { emptyCharacterEditorValue, type CharacterEditorValue, type CharacterProfileOption, type CharacterType } from "@/types/characters";

function text(value: unknown) {
  if (typeof value === "string") return value;
  if (typeof value === "number") return String(value);
  return "";
}

function record(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? value as Record<string, unknown>
    : {};
}

function stringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.map(text) : [];
}

function skillEntries(value: unknown) {
  return Array.isArray(value)
    ? value.filter((entry) => typeof entry === "object" && entry !== null).map((entry) => {
      const item = entry as Record<string, unknown>;
      return { name: text(item.name), die: text(item.die) };
    })
    : [];
}

function trainingEntries(value: unknown) {
  return Array.isArray(value)
    ? value.filter((entry) => typeof entry === "object" && entry !== null).map((entry) => {
      const item = entry as Record<string, unknown>;
      return { track: text(item.track), name: text(item.name) };
    })
    : [];
}

function mapMechanics(value: unknown): CharacterEditorValue["mechanics"] {
  const data = record(value);
  const attributes = record(data.attributes);
  const derived = record(data.derived);
  const knownKeys = new Set([
    "attributes", "skills", "specializations", "originSkillOptions", "originSkills", "learningSkills", "additionalSkills",
    "ethnicity", "ethnicTalent", "ethnicChoices", "origin", "profile", "profileAbility", "trainingTracks",
    "trainingTrackSelections", "trainingAbilities", "talentSelections", "talents", "abilities", "level", "derived",
  ]);
  const legacyExtra = Object.fromEntries(Object.entries(data).filter(([key]) => !knownKeys.has(key)));
  return {
    legacyExtra,
    attributes: {
      fisico: text(attributes.fisico),
      agilidade: text(attributes.agilidade),
      mente: text(attributes.mente),
      alma: text(attributes.alma),
    },
    legacySkills: text(data.skills),
    legacySpecializations: text(data.specializations),
    originSkillOptions: stringArray(data.originSkillOptions),
    originSkills: skillEntries(data.originSkills),
    learningSkills: skillEntries(data.learningSkills),
    additionalSkills: skillEntries(data.additionalSkills),
    ethnicity: text(data.ethnicity),
    ethnicTalent: text(data.ethnicTalent),
    ethnicChoices: text(data.ethnicChoices),
    origin: text(data.origin),
    profile: text(data.profile),
    profileAbility: text(data.profileAbility),
    legacyTrainingTracks: text(data.trainingTracks),
    trainingTrackSelections: stringArray(data.trainingTrackSelections),
    trainingAbilities: trainingEntries(data.trainingAbilities),
    talentSelections: stringArray(data.talentSelections),
    legacyTalents: text(data.talents),
    legacyAbilities: text(data.abilities),
    level: text(data.level),
    derived: {
      naturalDefense: text(derived.naturalDefense),
      displacement: text(derived.displacement),
      actionDice: text(derived.actionDice),
    },
  };
}

function mapResources(value: unknown): CharacterEditorValue["playerData"]["resources"] {
  const data = record(value);
  return {
    pv: text(data.pv_current),
    pvMax: text(data.pv_max),
    pe: text(data.pe_current),
    peMax: text(data.pe_max),
    pm: text(data.pm_current),
    pmMax: text(data.pm_max),
    moral: text(data.moral_current),
    copper: text(data.copper),
    silver: text(data.silver),
    gold: text(data.gold),
    modifiers: text(data.modifiers),
  };
}

export async function listMasterCharacters(characterType?: CharacterType) {
  const supabase = await createClient();
  let query = supabase
    .from("characters")
    .select("id, name, age, character_type, status, player_id, updated_at")
    .order("updated_at", { ascending: false });
  if (characterType) query = query.eq("character_type", characterType);
  return query;
}

export async function listLinkedCharacters() {
  const supabase = await createClient();
  return supabase
    .from("characters")
    .select("id, name, age, character_type, status, player_id, updated_at")
    .eq("character_type", "pj")
    .order("updated_at", { ascending: false });
}

export async function listPlayerProfiles(): Promise<CharacterProfileOption[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("profiles").select("id, role").eq("role", "jogador");
  if (error || !data) return [];
  return data.map((profile) => ({ id: profile.id, role: "jogador" }));
}

export async function getCharacterEditorData(
  characterId: string,
  role: UserRole,
): Promise<{ data: CharacterEditorValue | null; error: boolean }> {
  try {
    const supabase = await createClient();
    const { data: character, error: characterError } = await supabase
      .from("characters")
      .select("id, created_by, player_id, character_type, status, name, age, mechanical_data")
      .eq("id", characterId)
      .maybeSingle();

    if (characterError) return { data: null, error: true };
    if (!character) return { data: null, error: false };

    const [playerResult, itemResult, conditionResult, noteResult] = await Promise.all([
      supabase.from("character_player_data").select("*").eq("character_id", characterId).maybeSingle(),
      supabase.from("character_items").select("*").eq("character_id", characterId).order("created_at"),
      supabase.from("character_conditions").select("*").eq("character_id", characterId).order("created_at"),
      role === "mestre"
        ? supabase.from("gm_notes").select("content").eq("character_id", characterId).order("created_at")
        : Promise.resolve({ data: [], error: null }),
    ]);

    if (playerResult.error || itemResult.error || conditionResult.error || noteResult.error) {
      return { data: null, error: true };
    }

    const playerData = playerResult.data;
    const value: CharacterEditorValue = {
      ...emptyCharacterEditorValue,
      id: character.id,
      characterType: character.character_type,
      status: character.status,
      name: character.name,
      age: character.age ?? "",
      playerId: character.player_id ?? "",
      mechanics: mapMechanics(character.mechanical_data),
      playerData: {
        appearance: playerData?.appearance ?? "",
        history: playerData?.history ?? "",
        personality: playerData?.personality ?? "",
        motivations: playerData?.motivations ?? "",
        objectives: playerData?.objectives ?? "",
        beliefs: playerData?.beliefs ?? "",
        principles: playerData?.principles ?? "",
        realmOrigin: playerData?.realm_origin ?? "",
        personalNotes: playerData?.personal_notes ?? "",
        resources: mapResources(playerData),
      },
      portraitPath: playerData?.portrait_path ?? null,
      portraitUrl: null,
      items: (itemResult.data ?? []).map((item) => ({
        itemName: item.item_name,
        details: item.details,
        quantity: item.quantity === null ? "" : String(item.quantity),
        isEquipped: item.is_equipped,
        durabilityCurrent: item.durability_current === null ? "" : String(item.durability_current),
        durabilityMax: item.durability_max === null ? "" : String(item.durability_max),
      })),
      conditions: (conditionResult.data ?? []).map((condition) => ({
        conditionName: condition.condition_name,
        intensity: condition.intensity,
        details: condition.details,
      })),
      gmNotes: role === "mestre" ? (noteResult.data ?? []).map((note) => note.content) : [],
    };

    if (value.portraitPath) {
      const { data: signed } = await supabase.storage
        .from("character-portraits")
        .createSignedUrl(value.portraitPath, 60 * 60);
      value.portraitUrl = signed?.signedUrl ?? null;
    }

    return { data: value, error: false };
  } catch {
    return { data: null, error: true };
  }
}
