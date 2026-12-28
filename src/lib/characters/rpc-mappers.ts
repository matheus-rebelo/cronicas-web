import { encodeCharacterItemDetails } from "@/lib/characters/item-metadata";
import type { CharacterEditorValue, ManualMechanics } from "@/types/characters";

export function toRpcPlayerData(value: CharacterEditorValue["playerData"]) {
  return {
    appearance: value.appearance,
    history: value.history,
    personality: value.personality,
    motivations: value.motivations,
    objectives: value.objectives,
    beliefs: value.beliefs,
    principles: value.principles,
    realm_origin: value.realmOrigin,
    personal_notes: value.personalNotes,
    pv: value.resources.pv,
    pv_max: value.resources.pvMax,
    pe: value.resources.pe,
    pe_max: value.resources.peMax,
    pm: value.resources.pm,
    pm_max: value.resources.pmMax,
    moral: value.resources.moral,
    copper: value.resources.copper,
    silver: value.resources.silver,
    gold: value.resources.gold,
    modifiers: value.resources.modifiers,
  };
}

export function toRpcItems(value: CharacterEditorValue["items"]) {
  return value.map((item) => ({
    item_name: item.itemName,
    details: encodeCharacterItemDetails(item),
    quantity: item.quantity,
    is_equipped: item.isEquipped,
    durability_current: item.durabilityCurrent,
    durability_max: item.durabilityMax,
  }));
}

export function toRpcConditions(value: CharacterEditorValue["conditions"]) {
  return value.map((condition) => ({
    condition_name: condition.conditionName,
    intensity: condition.intensity,
    details: condition.details,
  }));
}

export function toRpcMechanicalData(value: ManualMechanics) {
  return {
    ...value.legacyExtra,
    attributes: value.attributes,
    skills: value.legacySkills,
    specializations: value.legacySpecializations,
    originSkillOptions: value.originSkillOptions,
    originSkills: value.originSkills,
    learningSkills: value.learningSkills,
    additionalSkills: value.additionalSkills,
    ethnicity: value.ethnicity,
    ethnicTalent: value.ethnicTalent,
    ethnicChoices: value.ethnicChoices,
    origin: value.origin,
    profile: value.profile,
    profileAbility: value.profileAbility,
    trainingTracks: value.legacyTrainingTracks,
    trainingTrackSelections: value.trainingTrackSelections,
    trainingAbilities: value.trainingAbilities,
    languages: value.languages,
    talentSelections: value.talentSelections,
    talents: value.legacyTalents,
    abilities: value.legacyAbilities,
    level: value.level,
    derived: {
      natural_defense: value.derived.naturalDefense,
      displacement: value.derived.displacement,
      action_dice: value.derived.actionDice,
    },
  };
}

export function toRpcCharacter(value: CharacterEditorValue) {
  return {
    player_id: value.playerId || null,
    character_type: value.characterType,
    status: value.status,
    name: value.name,
    age: value.age,
    mechanical_data: toRpcMechanicalData(value.mechanics),
  };
}

export function toRpcPlayerCharacterUpdate(value: Pick<CharacterEditorValue, "name" | "age" | "mechanics">) {
  return {
    name: value.name,
    age: value.age,
    mechanical_data: toRpcMechanicalData(value.mechanics),
  };
}
