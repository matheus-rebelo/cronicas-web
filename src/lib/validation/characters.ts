import type {
  CharacterConditionInput,
  CharacterEditorValue,
  CharacterItemInput,
  CharacterStatus,
  CharacterType,
  ManualSkillEntry,
  ManualTrainingAbility,
  ManualMechanics,
  ManualLanguageKnowledge,
  PlayerDataInput,
} from "@/types/characters";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const MAX_TEXT_LENGTH = 20_000;
const MAX_ROWS = 200;
const MAX_LEGACY_JSON_LENGTH = 100_000;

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

function readStringArray(value: unknown, field: string): ValidationResult<string[]> {
  if (!Array.isArray(value)) return invalid(`Lista inválida: ${field}.`);
  if (value.length > MAX_ROWS) return invalid(`Lista excede o limite: ${field}.`);
  const values: string[] = [];
  for (const entry of value) {
    const text = readText(entry, field);
    if (!text.ok) return invalid(text.error);
    values.push(text.value);
  }
  return valid(values);
}

function readSkillEntries(value: unknown, field: string): ValidationResult<ManualSkillEntry[]> {
  if (!Array.isArray(value)) return invalid(`Lista inválida: ${field}.`);
  if (value.length > MAX_ROWS) return invalid(`Lista excede o limite: ${field}.`);
  const entries: ManualSkillEntry[] = [];
  for (const row of value) {
    if (!isRecord(row)) return invalid(`Registro inválido: ${field}.`);
    const name = readText(row.name, `${field}.name`);
    const die = readText(row.die, `${field}.die`);
    if (!name.ok) return invalid(name.error);
    if (!die.ok) return invalid(die.error);
    if (!name.value.trim() && !die.value.trim()) continue;
    entries.push({ name: name.value, die: die.value });
  }
  return valid(entries);
}

function readTrainingAbilities(value: unknown): ValidationResult<ManualTrainingAbility[]> {
  if (!Array.isArray(value)) return invalid("Lista inválida: trainingAbilities.");
  if (value.length > MAX_ROWS) return invalid("Lista excede o limite: trainingAbilities.");
  const entries: ManualTrainingAbility[] = [];
  for (const row of value) {
    if (!isRecord(row)) return invalid("Registro de habilidade inválido.");
    const track = readText(row.track, "trainingAbility.track");
    const name = readText(row.name, "trainingAbility.name");
    if (!track.ok) return invalid(track.error);
    if (!name.ok) return invalid(name.error);
    if (!track.value.trim() && !name.value.trim()) continue;
    entries.push({ track: track.value, name: name.value });
  }
  return valid(entries);
}

function readLanguageKnowledge(value: unknown): ValidationResult<ManualLanguageKnowledge> {
  if (value === undefined || value === null) return valid({ imperialKnown: false, nativeDialect: "", additionalLanguages: [] });
  if (!isRecord(value)) return invalid("Dados de idiomas inválidos.");
  const imperialKnown = readBoolean(value.imperialKnown, "languages.imperialKnown");
  const nativeDialect = readText(value.nativeDialect, "languages.nativeDialect");
  const additionalLanguages = readStringArray(value.additionalLanguages ?? [], "languages.additionalLanguages");
  if (!imperialKnown.ok) return invalid(imperialKnown.error);
  if (!nativeDialect.ok) return invalid(nativeDialect.error);
  if (!additionalLanguages.ok) return invalid(additionalLanguages.error);
  return valid({ imperialKnown: imperialKnown.value, nativeDialect: nativeDialect.value, additionalLanguages: additionalLanguages.value });
}

function readLegacyJson(value: unknown): ValidationResult<Record<string, unknown>> {
  if (value === undefined || value === null) return valid({});
  if (!isRecord(value)) return invalid("Dados mecânicos anteriores inválidos.");
  try {
    const encoded = JSON.stringify(value);
    if (!encoded || encoded.length > MAX_LEGACY_JSON_LENGTH) return invalid("Dados mecânicos anteriores excedem o limite permitido.");
    return valid(JSON.parse(encoded) as Record<string, unknown>);
  } catch {
    return invalid("Dados mecânicos anteriores não puderam ser preservados.");
  }
}

function readMechanics(value: unknown): ValidationResult<ManualMechanics> {
  if (!isRecord(value)) return invalid("Características mecânicas inválidas.");
  const legacyExtra = readLegacyJson(value.legacyExtra);
  const attributes = isRecord(value.attributes) ? value.attributes : {};
  const derived = isRecord(value.derived) ? value.derived : {};
  const fisico = readText(attributes.fisico, "fisico");
  const agilidade = readText(attributes.agilidade, "agilidade");
  const mente = readText(attributes.mente, "mente");
  const alma = readText(attributes.alma, "alma");
  const legacySkills = readText(value.legacySkills ?? value.skills, "skills");
  const legacySpecializations = readText(value.legacySpecializations ?? value.specializations, "specializations");
  const originSkillOptions = readStringArray(value.originSkillOptions ?? [], "originSkillOptions");
  const originSkills = readSkillEntries(value.originSkills ?? [], "originSkills");
  const learningSkills = readSkillEntries(value.learningSkills ?? [], "learningSkills");
  const additionalSkills = readSkillEntries(value.additionalSkills ?? [], "additionalSkills");
  const ethnicity = readText(value.ethnicity, "ethnicity");
  const ethnicTalent = readText(value.ethnicTalent, "ethnicTalent");
  const ethnicChoices = readText(value.ethnicChoices, "ethnicChoices");
  const origin = readText(value.origin, "origin");
  const profile = readText(value.profile, "profile");
  const profileAbility = readText(value.profileAbility, "profileAbility");
  const legacyTrainingTracks = readText(value.legacyTrainingTracks ?? value.trainingTracks, "trainingTracks");
  const trainingTrackSelections = readStringArray(value.trainingTrackSelections ?? [], "trainingTrackSelections");
  const trainingAbilities = readTrainingAbilities(value.trainingAbilities ?? []);
  const languages = readLanguageKnowledge(value.languages);
  const talentSelections = readStringArray(value.talentSelections ?? [], "talentSelections");
  const legacyTalents = readText(value.legacyTalents ?? value.talents, "talents");
  const legacyAbilities = readText(value.legacyAbilities ?? value.abilities, "abilities");
  const level = readText(value.level, "level");
  const naturalDefense = readText(derived.naturalDefense, "naturalDefense");
  const displacement = readText(derived.displacement, "displacement");
  const actionDice = readText(derived.actionDice, "actionDice");
  if (!legacyExtra.ok) return invalid(legacyExtra.error);
  if (!fisico.ok) return invalid(fisico.error);
  if (!agilidade.ok) return invalid(agilidade.error);
  if (!mente.ok) return invalid(mente.error);
  if (!alma.ok) return invalid(alma.error);
  if (!legacySkills.ok) return invalid(legacySkills.error);
  if (!legacySpecializations.ok) return invalid(legacySpecializations.error);
  if (!originSkillOptions.ok) return invalid(originSkillOptions.error);
  if (!originSkills.ok) return invalid(originSkills.error);
  if (!learningSkills.ok) return invalid(learningSkills.error);
  if (!additionalSkills.ok) return invalid(additionalSkills.error);
  if (!ethnicity.ok) return invalid(ethnicity.error);
  if (!ethnicTalent.ok) return invalid(ethnicTalent.error);
  if (!ethnicChoices.ok) return invalid(ethnicChoices.error);
  if (!origin.ok) return invalid(origin.error);
  if (!profile.ok) return invalid(profile.error);
  if (!profileAbility.ok) return invalid(profileAbility.error);
  if (!legacyTrainingTracks.ok) return invalid(legacyTrainingTracks.error);
  if (!trainingTrackSelections.ok) return invalid(trainingTrackSelections.error);
  if (!trainingAbilities.ok) return invalid(trainingAbilities.error);
  if (!languages.ok) return invalid(languages.error);
  if (!talentSelections.ok) return invalid(talentSelections.error);
  if (!legacyTalents.ok) return invalid(legacyTalents.error);
  if (!legacyAbilities.ok) return invalid(legacyAbilities.error);
  if (!level.ok) return invalid(level.error);
  if (!naturalDefense.ok) return invalid(naturalDefense.error);
  if (!displacement.ok) return invalid(displacement.error);
  if (!actionDice.ok) return invalid(actionDice.error);

  return valid({
    legacyExtra: legacyExtra.value,
    attributes: { fisico: fisico.value, agilidade: agilidade.value, mente: mente.value, alma: alma.value },
    legacySkills: legacySkills.value,
    legacySpecializations: legacySpecializations.value,
    originSkillOptions: originSkillOptions.value,
    originSkills: originSkills.value,
    learningSkills: learningSkills.value,
    additionalSkills: additionalSkills.value,
    ethnicity: ethnicity.value,
    ethnicTalent: ethnicTalent.value,
    ethnicChoices: ethnicChoices.value,
    origin: origin.value,
    profile: profile.value,
    profileAbility: profileAbility.value,
    legacyTrainingTracks: legacyTrainingTracks.value,
    trainingTrackSelections: trainingTrackSelections.value,
    trainingAbilities: trainingAbilities.value,
    languages: languages.value,
    talentSelections: talentSelections.value,
    legacyTalents: legacyTalents.value,
    legacyAbilities: legacyAbilities.value,
    level: level.value,
    derived: { naturalDefense: naturalDefense.value, displacement: displacement.value, actionDice: actionDice.value },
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
    const category = readText(row.category, "category");
    const section = readText(row.section, "section");
    const quantity = readNumericText(row.quantity, "quantity");
    const isEquipped = readBoolean(row.isEquipped, "isEquipped");
    const durabilityCurrent = readNumericText(row.durabilityCurrent, "durabilityCurrent");
    const durabilityMax = readNumericText(row.durabilityMax, "durabilityMax");
    if (!itemName.ok) return invalid(itemName.error);
    if (!details.ok) return invalid(details.error);
    if (!category.ok) return invalid(category.error);
    if (!section.ok) return invalid(section.error);
    if (!quantity.ok) return invalid(quantity.error);
    if (!isEquipped.ok) return invalid(isEquipped.error);
    if (!durabilityCurrent.ok) return invalid(durabilityCurrent.error);
    if (!durabilityMax.ok) return invalid(durabilityMax.error);
    items.push({ itemName: itemName.value, details: details.value, category: category.value, section: section.value, quantity: quantity.value, isEquipped: isEquipped.value, durabilityCurrent: durabilityCurrent.value, durabilityMax: durabilityMax.value });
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
  if (id.value && (!Number.isSafeInteger(input.version) || Number(input.version) < 1)) return invalid("Versão da ficha inválida. Atualize a página e tente novamente.");
  if (!id.value && input.version !== 0) return invalid("Versão inicial da ficha inválida.");

  return valid({
    id: id.value || null,
    version: id.value ? Number(input.version) : 0,
    characterType: input.characterType as CharacterType,
    status: input.status as CharacterStatus,
    name: name.value,
    age: age.value,
    playerId: playerId.value,
    portraitPath: null,
    portraitUrl: null,
    mechanics: mechanics.value,
    playerData: playerData.value,
    items: items.value,
    conditions: conditions.value,
    gmNotes: gmNotes.value,
  });
}

export function parsePlayerCharacterInput(input: unknown): ValidationResult<{
  version: number;
  name: string;
  age: string;
  mechanics: ManualMechanics;
  playerData: PlayerDataInput;
  items: CharacterItemInput[];
  conditions: CharacterConditionInput[];
}> {
  if (!isRecord(input)) return invalid("Dados da ficha inválidos.");
  if (!Number.isSafeInteger(input.version) || Number(input.version) < 1) return invalid("Versão da ficha inválida. Atualize a página e tente novamente.");
  const name = readText(input.name, "name");
  const age = readText(input.age, "age");
  const mechanics = readMechanics(input.mechanics);
  const playerData = readPlayerData(input.playerData);
  const items = readItems(input.items);
  const conditions = readConditions(input.conditions);
  if (!name.ok) return invalid(name.error);
  if (!age.ok) return invalid(age.error);
  if (!mechanics.ok) return invalid(mechanics.error);
  if (!playerData.ok) return invalid(playerData.error);
  if (!items.ok) return invalid(items.error);
  if (!conditions.ok) return invalid(conditions.error);
  return valid({ version: Number(input.version), name: name.value, age: age.value, mechanics: mechanics.value, playerData: playerData.value, items: items.value, conditions: conditions.value });
}

export function parseCharacterId(input: unknown): string | null {
  return typeof input === "string" && UUID_PATTERN.test(input) ? input : null;
}
