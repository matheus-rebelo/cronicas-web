import type { CharacterEditorValue, ManualLanguageKnowledge, ManualTrainingAbility } from "@/types/characters";

function record(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? value as Record<string, unknown>
    : {};
}

function text(value: unknown): string {
  if (typeof value === "string") return value;
  if (typeof value === "number") return String(value);
  return "";
}

export function mapCharacterResources(value: unknown): CharacterEditorValue["playerData"]["resources"] {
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

export function mapCharacterDerived(value: unknown): CharacterEditorValue["mechanics"]["derived"] {
  const data = record(value);
  return {
    naturalDefense: text(data.naturalDefense ?? data.natural_defense),
    displacement: text(data.displacement),
    actionDice: text(data.actionDice ?? data.action_dice),
  };
}

export function mapTrainingAbilities(value: unknown): ManualTrainingAbility[] {
  return Array.isArray(value)
    ? value.filter((entry) => typeof entry === "object" && entry !== null && !Array.isArray(entry)).map((entry) => {
      const item = entry as Record<string, unknown>;
      return { track: text(item.track), name: text(item.name) };
    })
    : [];
}

export function mapCharacterLanguages(value: unknown): ManualLanguageKnowledge {
  const data = record(value);
  return {
    imperialKnown: data.imperialKnown === true,
    nativeDialect: text(data.nativeDialect),
    additionalLanguages: Array.isArray(data.additionalLanguages) ? data.additionalLanguages.map(text) : [],
  };
}
