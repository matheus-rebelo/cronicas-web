export type AttributeKey = "fisico" | "agilidade" | "mente" | "alma";

export const ATTRIBUTE_CATALOG: Array<{ id: AttributeKey; label: string }> = [
  { id: "fisico", label: "Físico" },
  { id: "agilidade", label: "Agilidade" },
  { id: "mente", label: "Mente" },
  { id: "alma", label: "Alma" },
];

export const DIE_CATALOG: Array<{ value: "d4" | "d6" | "d8" | "d10" | "d12"; classification?: string }> = [
  { value: "d4", classification: "Deficiente" },
  { value: "d6", classification: "Padrão" },
  { value: "d8", classification: "Treinado" },
  { value: "d10", classification: "Notável" },
  { value: "d12" },
];

export const INITIAL_ATTRIBUTE_DICE = ["d4", "d6", "d8", "d10"] as const;

export const LEARNING_DICE_BY_MIND: Record<string, readonly string[]> = {
  d4: ["d8", "d8", "d6", "d6"],
  d6: ["d10", "d8", "d6", "d6"],
  d8: ["d10", "d8", "d8", "d6", "d6"],
  d10: ["d10", "d10", "d8", "d8", "d6"],
};

export const PROFILE_CATALOG = [
  { name: "Impetuoso", ability: "Ímpeto", initialEssence: "5" },
  { name: "Obstinado", ability: "Perseverança", initialEssence: "5" },
  { name: "Adaptativo", ability: "Versatilidade", initialEssence: "4" },
  { name: "Prudente", ability: "Cálculo", initialEssence: "3" },
  { name: "Oportunista", ability: "Brecha", initialEssence: "3" },
] as const;

export type EthnicityCatalogEntry = { name: string; description?: string; talent?: string };
export type OriginCatalogEntry = { name: string; description?: string; skillOptions: readonly string[] };
export type RealmCatalogEntry = { name: string; description?: string };
export type SkillCatalogEntry = { name: string; attribute?: AttributeKey; specialty?: boolean };
export type TalentCatalogEntry = { name: string; description?: string };
export type TrainingCatalogEntry = { track: string; abilities: readonly { name: string; description?: string }[] };

// The current rules document does not provide these names. Keep the typed
// catalogs empty rather than fabricating RPG content; manual entry remains available.
export const ETHNICITY_CATALOG: readonly EthnicityCatalogEntry[] = [];
export const ORIGIN_CATALOG: readonly OriginCatalogEntry[] = [];
export const REALM_CATALOG: readonly RealmCatalogEntry[] = [];
export const SKILL_CATALOG: readonly SkillCatalogEntry[] = [];
export const TALENT_CATALOG: readonly TalentCatalogEntry[] = [];
export const TRAINING_CATALOG: readonly TrainingCatalogEntry[] = [];

export const DEFENSE_AND_MOVEMENT_BY_AGILITY: Record<string, { defense: string; movement: string }> = {
  d4: { defense: "10", movement: "6 m" },
  d6: { defense: "10", movement: "6 m" },
  d8: { defense: "11", movement: "7,5 m" },
  d10: { defense: "12", movement: "9 m" },
};

export const INITIAL_EQUIPMENT_GUIDE = {
  startingWealth: "40 PO",
  unspentWealth: "Descartado ao concluir a criação.",
  startingMoney: "5 PO",
  moneyRestriction: "Não utilizar durante a criação.",
  conversion: "1 PO = 10 PP = 100 PC",
} as const;
