import type {
  CharacterConditionInput,
  CharacterEditorValue,
  CharacterItemInput,
  CharacterStatus,
  CharacterType,
  ManualMechanics,
  PlayerDataInput,
} from "@/types/characters";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const MAX_TEXT_LENGTH = 20_000;
const MAX_ROWS = 200;

type ValidationResult<T> =
  | { ok: true; value: T; error: null }
  | { ok: false; value: null; error: string };

const valid = <T>(value: T): ValidationResult<T> => ({ ok: true, value, error: null });
const invalid = (error: string): ValidationResult<never> => ({ ok: false, value: null, error });

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readText(value: unknown, field: string): ValidationResult<string> {
  if (value === undefined || value === null) return valid("");
  if (typeof value !== "string") return invalid(`Campo inválido: ${field}.`);
  if (value.length > MAX_TEXT_LENGTH) return invalid(`Campo excede o limite: ${field}.`);
  return valid(value);
}

function readBoolean(value: unknown, field: string): ValidationResult<boolean> {
  if (value === undefined || value === null) return valid(false);
  if (typeof value !== "boolean") return invalid(`Campo inválido: ${field}.`);
  return valid(value);
}

function readNumericText(value: unknown, field: string): ValidationResult<string> {
  const text = readText(value, field);
  if (!text.ok) return text;
  const normalized = text.value.trim();
  if (normalized && !Number.isFinite(Number(normalized))) {
    return invalid(`Informe um valor numérico válido em ${field}.`);
  }
  return valid(normalized);
}

function readMechanics(value: unknown): ValidationResult<ManualMechanics> {
  if (!isRecord(value)) return invalid("Características mecânicas inválidas.");
  const attributes = isRecord(value.attributes) ? value.attributes : {};
  const derived = isRecord(value.derived) ? value.derived : {};
  const fisico = readText(attributes.fisico, "fisico");
  const agilidade = readText(attributes.agilidade, "agilidade");
  const mente = readText(attributes.mente, "mente");
  const alma = readText(attributes.alma, "alma");
  const skills = readText(value.skills, "skills");
  const specializations = readText(value.specializations, "specializations");
  const ethnicity = readText(value.ethnicity, "ethnicity");
  const origin = readText(value.origin, "origin");
  const profile = readText(value.profile, "profile");
  const trainingTracks = readText(value.trainingTracks, "trainingTracks");
  const talents = readText(value.talents, "talents");
  const abilities = readText(value.abilities, "abilities");
  const level = readText(value.level, "level");
  const naturalDefense = readText(derived.naturalDefense, "naturalDefense");
  const displacement = readText(derived.displacement, "displacement");
  if (!fisico.ok) return invalid(fisico.error);
  if (!agilidade.ok) return invalid(agilidade.error);
  if (!mente.ok) return invalid(mente.error);
  if (!alma.ok) return invalid(alma.error);
  if (!skills.ok) return invalid(skills.error);
  if (!specializations.ok) return invalid(specializations.error);
  if (!ethnicity.ok) return invalid(ethnicity.error);
  if (!origin.ok) return invalid(origin.error);
  if (!profile.ok) return invalid(profile.error);
  if (!trainingTracks.ok) return invalid(trainingTracks.error);
  if (!talents.ok) return invalid(talents.error);
  if (!abilities.ok) return invalid(abilities.error);
  if (!level.ok) return invalid(level.error);
  if (!naturalDefense.ok) return invalid(naturalDefense.error);
  if (!displacement.ok) return invalid(displacement.error);

  return valid({
    attributes: { fisico: fisico.value, agilidade: agilidade.value, mente: mente.value, alma: alma.value },
    skills: skills.value,
    specializations: specializations.value,
    ethnicity: ethnicity.value,
    origin: origin.value,
    profile: profile.value,
    trainingTracks: trainingTracks.value,
    talents: talents.value,
    abilities: abilities.value,
    level: level.value,
    derived: { naturalDefense: naturalDefense.value, displacement: displacement.value },
  });
}

function readPlayerData(value: unknown): ValidationResult<PlayerDataInput> {
  if (!isRecord(value)) return invalid("Informações narrativas inválidas.");
  const resources = isRecord(value.resources) ? value.resources : {};
  const appearance = readText(value.appearance, "appearance");
  const history = readText(value.history, "history");
  const personality = readText(value.personality, "personality");
  const motivations = readText(value.motivations, "motivations");
  const objectives = readText(value.objectives, "objectives");
  const beliefs = readText(value.beliefs, "beliefs");
  const principles = readText(value.principles, "principles");
  const realmOrigin = readText(value.realmOrigin, "realmOrigin");
  const personalNotes = readText(value.personalNotes, "personalNotes");
  const pv = readText(resources.pv, "pv");
  const pvMax = readText(resources.pvMax, "pvMax");
  const pe = readText(resources.pe, "pe");
  const peMax = readText(resources.peMax, "peMax");
  const pm = readText(resources.pm, "pm");
  const pmMax = readText(resources.pmMax, "pmMax");
  const moral = readText(resources.moral, "moral");
  const copper = readText(resources.copper, "copper");
  const silver = readText(resources.silver, "silver");
  const gold = readText(resources.gold, "gold");
  const modifiers = readText(resources.modifiers, "modifiers");
  if (!appearance.ok) return invalid(appearance.error);
  if (!history.ok) return invalid(history.error);
  if (!personality.ok) return invalid(personality.error);
  if (!motivations.ok) return invalid(motivations.error);
  if (!objectives.ok) return invalid(objectives.error);
  if (!beliefs.ok) return invalid(beliefs.error);
  if (!principles.ok) return invalid(principles.error);
  if (!realmOrigin.ok) return invalid(realmOrigin.error);
  if (!personalNotes.ok) return invalid(personalNotes.error);
  if (!pv.ok) return invalid(pv.error);
  if (!pvMax.ok) return invalid(pvMax.error);
  if (!pe.ok) return invalid(pe.error);
  if (!peMax.ok) return invalid(peMax.error);
  if (!pm.ok) return invalid(pm.error);
  if (!pmMax.ok) return invalid(pmMax.error);
  if (!moral.ok) return invalid(moral.error);
  if (!copper.ok) return invalid(copper.error);
  if (!silver.ok) return invalid(silver.error);
  if (!gold.ok) return invalid(gold.error);
  if (!modifiers.ok) return invalid(modifiers.error);

  return valid({
    appearance: appearance.value,
    history: history.value,
    personality: personality.value,
    motivations: motivations.value,
    objectives: objectives.value,
    beliefs: beliefs.value,
    principles: principles.value,
    realmOrigin: realmOrigin.value,
    personalNotes: personalNotes.value,
    resources: { pv: pv.value, pvMax: pvMax.value, pe: pe.value, peMax: peMax.value, pm: pm.value, pmMax: pmMax.value, moral: moral.value, copper: copper.value, silver: silver.value, gold: gold.value, modifiers: modifiers.value },
  });
}

function readItems(value: unknown): ValidationResult<CharacterItemInput[]> {
  if (!Array.isArray(value)) return invalid("Lista de inventário inválida.");
  if (value.length > MAX_ROWS) return invalid("Há itens demais para salvar de uma vez.");
  const items: CharacterItemInput[] = [];
  for (const row of value) {
    if (!isRecord(row)) return invalid("Item inválido.");
    const itemName = readText(row.itemName, "itemName");
    const details = readText(row.details, "details");
    const quantity = readNumericText(row.quantity, "quantity");
    const isEquipped = readBoolean(row.isEquipped, "isEquipped");
    const durabilityCurrent = readNumericText(row.durabilityCurrent, "durabilityCurrent");
    const durabilityMax = readNumericText(row.durabilityMax, "durabilityMax");
    if (!itemName.ok) return invalid(itemName.error);
    if (!details.ok) return invalid(details.error);
    if (!quantity.ok) return invalid(quantity.error);
    if (!isEquipped.ok) return invalid(isEquipped.error);
    if (!durabilityCurrent.ok) return invalid(durabilityCurrent.error);
    if (!durabilityMax.ok) return invalid(durabilityMax.error);
    items.push({ itemName: itemName.value, details: details.value, quantity: quantity.value, isEquipped: isEquipped.value, durabilityCurrent: durabilityCurrent.value, durabilityMax: durabilityMax.value });
  }
  return valid(items);
}

function readConditions(value: unknown): ValidationResult<CharacterConditionInput[]> {
  if (!Array.isArray(value)) return invalid("Lista de condições inválida.");
  if (value.length > MAX_ROWS) return invalid("Há condições demais para salvar de uma vez.");
  const conditions: CharacterConditionInput[] = [];
  for (const row of value) {
    if (!isRecord(row)) return invalid("Condição inválida.");
    const conditionName = readText(row.conditionName, "conditionName");
    const intensity = readText(row.intensity, "intensity");
    const details = readText(row.details, "details");
    if (!conditionName.ok) return invalid(conditionName.error);
    if (!intensity.ok) return invalid(intensity.error);
    if (!details.ok) return invalid(details.error);
    conditions.push({ conditionName: conditionName.value, intensity: intensity.value, details: details.value });
  }
  return valid(conditions);
}

function readNotes(value: unknown): ValidationResult<string[]> {
  if (!Array.isArray(value)) return invalid("Lista de anotações inválida.");
  if (value.length > MAX_ROWS) return invalid("Há anotações demais para salvar de uma vez.");
  const notes: string[] = [];
  for (const row of value) {
    const note = readText(row, "gmNote");
    if (!note.ok) return note;
    notes.push(note.value);
  }
  return valid(notes);
}

export function parseMasterCharacterInput(input: unknown): ValidationResult<CharacterEditorValue> {
  if (!isRecord(input)) return invalid("Dados da ficha inválidos.");
  const id = readText(input.id, "id");
  const name = readText(input.name, "name");
  const age = readText(input.age, "age");
  const playerId = readText(input.playerId, "playerId");
  const mechanics = readMechanics(input.mechanics);
  const playerData = readPlayerData(input.playerData);
  const items = readItems(input.items);
  const conditions = readConditions(input.conditions);
  const gmNotes = readNotes(input.gmNotes);
  if (!id.ok) return invalid(id.error);
  if (!name.ok) return invalid(name.error);
  if (!age.ok) return invalid(age.error);
  if (!playerId.ok) return invalid(playerId.error);
  if (!mechanics.ok) return invalid(mechanics.error);
  if (!playerData.ok) return invalid(playerData.error);
  if (!items.ok) return invalid(items.error);
  if (!conditions.ok) return invalid(conditions.error);
  if (!gmNotes.ok) return invalid(gmNotes.error);

  if (input.characterType !== "pj" && input.characterType !== "npc") return invalid("Tipo de personagem inválido.");
  if (input.status !== "rascunho" && input.status !== "ativo" && input.status !== "arquivado") return invalid("Estado da ficha inválido.");
  if (id.value && !UUID_PATTERN.test(id.value)) return invalid("Identificador de ficha inválido.");
  if (playerId.value && !UUID_PATTERN.test(playerId.value)) return invalid("Identificador de jogador inválido.");

  return valid({
    id: id.value || null,
    characterType: input.characterType as CharacterType,
    status: input.status as CharacterStatus,
    name: name.value,
    age: age.value,
    playerId: playerId.value,
    mechanics: mechanics.value,
    playerData: playerData.value,
    items: items.value,
    conditions: conditions.value,
    gmNotes: gmNotes.value,
  });
}

export function parsePlayerCharacterInput(input: unknown): ValidationResult<{
  playerData: PlayerDataInput;
  items: CharacterItemInput[];
  conditions: CharacterConditionInput[];
}> {
  if (!isRecord(input)) return invalid("Dados da ficha inválidos.");
  const playerData = readPlayerData(input.playerData);
  const items = readItems(input.items);
  const conditions = readConditions(input.conditions);
  if (!playerData.ok) return invalid(playerData.error);
  if (!items.ok) return invalid(items.error);
  if (!conditions.ok) return invalid(conditions.error);
  return valid({ playerData: playerData.value, items: items.value, conditions: conditions.value });
}

export function parseCharacterId(input: unknown): string | null {
  return typeof input === "string" && UUID_PATTERN.test(input) ? input : null;
}
