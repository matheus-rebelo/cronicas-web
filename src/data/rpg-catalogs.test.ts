import { describe, expect, it } from "vitest";
import {
  ATTRIBUTE_CATALOG,
  ADDITIONAL_LANGUAGES_BY_MIND,
  DIALECT_CATALOG,
  DIE_CATALOG,
  DAMAGE_TYPE_CATALOG,
  EQUIPMENT_CATALOG,
  ETHNIC_GROUP_CATALOG,
  ETHNICITY_CATALOG,
  ETHNIC_TALENT_CATALOG,
  findCatalogEntryByIdOrName,
  INITIAL_ATTRIBUTE_DICE,
  learningSkillCatalog,
  LEARNING_DICE_BY_MIND,
  LANGUAGE_CATALOG,
  ORIGIN_CATALOG,
  PROFILE_CATALOG,
  REALM_CATALOG,
  SKILL_CATALOG,
  ARMOR_CATALOG,
  CONDITION_CATALOG,
  CONDITION_GENERAL_RULES,
  SERVICE_CATALOG,
  SHIELD_CATALOG,
  SHIELD_CATALOG_RULES,
  WEAPON_CATALOG,
  WEAPON_PROPERTY_CATALOG,
  ARMOR_CATALOG_RULES,
  TALENT_CATALOG,
  TRAINING_ABILITY_CATALOG,
  TRAINING_CATALOG,
} from "./rpg-catalogs";

describe("documented character creation catalogs", () => {
  it("has stable unique skill ids, documented names, attributes, categories, and descriptions", () => {
    expect(SKILL_CATALOG).toHaveLength(35);
    expect(new Set(SKILL_CATALOG.map((entry) => entry.id)).size).toBe(SKILL_CATALOG.length);
    expect(new Set(SKILL_CATALOG.map((entry) => entry.name)).size).toBe(SKILL_CATALOG.length);
    expect(SKILL_CATALOG.every((entry) => ATTRIBUTE_CATALOG.some((attribute) => attribute.id === entry.attribute))).toBe(true);
    expect(SKILL_CATALOG.every((entry) => entry.description.trim().length > 0)).toBe(true);
    expect(SKILL_CATALOG.filter((entry) => entry.category === "marcial").map((entry) => entry.name)).toEqual([
      "Luta", "Armas Pesadas", "Armas Leves", "Armas de Disparo", "Arremesso",
    ]);
    expect(SKILL_CATALOG.find((entry) => entry.name === "Ofício")?.specialty).toBe(true);
    expect(SKILL_CATALOG.find((entry) => entry.name === "Artes")?.specialty).toBe(true);
  });

  it("resolves origin skill references and keeps the documented unresolved option explicit", () => {
    expect(ORIGIN_CATALOG).toHaveLength(11);
    expect(new Set(ORIGIN_CATALOG.map((entry) => entry.id)).size).toBe(ORIGIN_CATALOG.length);
    for (const origin of ORIGIN_CATALOG) {
      expect(origin.skillOptions).toHaveLength(4);
      for (const option of origin.skillOptions) {
        if (option.type === "skill") expect(SKILL_CATALOG.some((entry) => entry.id === option.skillId)).toBe(true);
      }
    }
    const unresolved = ORIGIN_CATALOG.flatMap((origin) => origin.skillOptions.filter((option) => option.type === "unresolved"));
    expect(unresolved).toEqual([{ type: "unresolved", name: "Destreza Manual" }]);
    expect(ORIGIN_CATALOG.find((origin) => origin.id === "militar")?.skillOptions.some((option) => option.type === "category" && option.category === "marcial")).toBe(true);
  });

  it("excludes origin choices from learning suggestions while accepting legacy skill names", () => {
    const learning = learningSkillCatalog(["atletismo", "História"]);
    expect(learning.some((entry) => entry.id === "atletismo" || entry.id === "historia")).toBe(false);
    expect(learning).toHaveLength(SKILL_CATALOG.length - 2);
    expect(LEARNING_DICE_BY_MIND).toEqual({
      d4: ["d8", "d8", "d6", "d6"],
      d6: ["d10", "d8", "d6", "d6"],
      d8: ["d10", "d8", "d8", "d6", "d6"],
      d10: ["d10", "d10", "d8", "d8", "d6"],
    });
  });

  it("keeps ethnicity hierarchy and all talent references valid", () => {
    expect(ETHNIC_GROUP_CATALOG.map((entry) => entry.name)).toEqual(["Edaín", "Haedrim"]);
    expect(ETHNICITY_CATALOG).toHaveLength(9);
    expect(ETHNIC_TALENT_CATALOG).toHaveLength(9);
    expect(new Set(ETHNICITY_CATALOG.map((entry) => entry.id)).size).toBe(ETHNICITY_CATALOG.length);
    for (const ethnicity of ETHNICITY_CATALOG) {
      if (ethnicity.groupId) expect(ETHNIC_GROUP_CATALOG.some((group) => group.id === ethnicity.groupId)).toBe(true);
      if (ethnicity.talentId) expect(ETHNIC_TALENT_CATALOG.some((talent) => talent.id === ethnicity.talentId)).toBe(true);
    }
    expect(ETHNICITY_CATALOG.some((entry) => entry.name === "Edaín" || entry.name === "Haedrim")).toBe(false);
    expect(ETHNICITY_CATALOG.find((entry) => entry.id === "mestico")?.talentId).toBe("sangue-misturado");
    expect(ETHNICITY_CATALOG.filter((entry) => entry.groupId === "edain")).toHaveLength(5);
    expect(ETHNICITY_CATALOG.filter((entry) => entry.groupId === "haedrim")).toHaveLength(3);
  });

  it("preserves existing profile names and adds documented descriptions and ability references", () => {
    expect(PROFILE_CATALOG.map((profile) => [profile.name, profile.ability, profile.initialEssence])).toEqual([
      ["Impetuoso", "Ímpeto", "5"],
      ["Obstinado", "Perseverança", "5"],
      ["Adaptativo", "Versatilidade", "4"],
      ["Prudente", "Cálculo", "3"],
      ["Oportunista", "Brecha", "3"],
    ]);
    expect(PROFILE_CATALOG.every((profile) => profile.id && profile.description && profile.abilityDescription)).toBe(true);
    expect(findCatalogEntryByIdOrName(PROFILE_CATALOG, "Impetuoso")?.id).toBe("impetuoso");
    expect(findCatalogEntryByIdOrName(PROFILE_CATALOG, "impetuoso")?.name).toBe("Impetuoso");
    expect(findCatalogEntryByIdOrName(ORIGIN_CATALOG, "Nobre")?.id).toBe("nobre");
    expect(findCatalogEntryByIdOrName(ETHNIC_GROUP_CATALOG, "Edaín")?.id).toBe("edain");
    expect(findCatalogEntryByIdOrName(SKILL_CATALOG, "Atletismo")?.id).toBe("atletismo");
  });

  it("keeps the nine author-provided realm names and stable identifiers", () => {
    expect(REALM_CATALOG.map((entry) => entry.name)).toEqual([
      "Galard", "Lancastilla", "Vhordalia", "Zaphyr", "Panteria", "Syoux", "Dolldurr", "Caeryon", "Ilhas Negras",
    ]);
    expect(new Set(REALM_CATALOG.map((entry) => entry.id)).size).toBe(9);
    expect(findCatalogEntryByIdOrName(REALM_CATALOG, "Lancastilla")?.id).toBe("lancastilla");
  });

  it("keeps language families distinct from the Imperial language and references dialects correctly", () => {
    expect(LANGUAGE_CATALOG.map((language) => [language.id, language.name, language.type])).toEqual([
      ["imperial", "Imperial", "language"], ["goedrim", "Goëdrim", "family"], ["fanari", "Fanari", "family"],
    ]);
    expect(new Set(LANGUAGE_CATALOG.map((language) => language.id)).size).toBe(LANGUAGE_CATALOG.length);
    expect(LANGUAGE_CATALOG.find((language) => language.id === "imperial")?.memberIds).toEqual([]);
    expect(DIALECT_CATALOG).toHaveLength(7);
    expect(DIALECT_CATALOG.filter((dialect) => dialect.languageId === "goedrim").map((dialect) => dialect.name)).toEqual(["Caenori", "Galanor", "Njordüm"]);
    expect(DIALECT_CATALOG.filter((dialect) => dialect.languageId === "fanari").map((dialect) => dialect.name)).toEqual(["Alanar", "Zachonyr", "Mrozhain", "Guenyar"]);
    for (const language of LANGUAGE_CATALOG) {
      expect(language.memberIds).toEqual(DIALECT_CATALOG.filter((dialect) => dialect.languageId === language.id).map((dialect) => dialect.id));
    }
    expect(new Set(DIALECT_CATALOG.map((dialect) => dialect.id)).size).toBe(DIALECT_CATALOG.length);
    expect(DIALECT_CATALOG.every((dialect) => LANGUAGE_CATALOG.some((language) => language.id === dialect.languageId && language.type === "family"))).toBe(true);
  });

  it("provides only the documented additional-language reference by Mind", () => {
    expect(ADDITIONAL_LANGUAGES_BY_MIND).toEqual({ d4: 0, d6: 1, d8: 2, d10: 3, d12: 4 });
  });

  it("keeps equipment, weapon, armor, shield, and service entries uniquely identified with prices", () => {
    expect(EQUIPMENT_CATALOG).toHaveLength(166);
    expect(WEAPON_CATALOG).toHaveLength(36);
    expect(DAMAGE_TYPE_CATALOG.map((type) => type.name)).toEqual(["Cortante", "Perfurante", "Contundente"]);
    expect(WEAPON_CATALOG.every((weapon) => DAMAGE_TYPE_CATALOG.some((type) => type.name === weapon.damageType))).toBe(true);
    expect(ARMOR_CATALOG).toHaveLength(9);
    expect(SHIELD_CATALOG).toHaveLength(3);
    expect(SERVICE_CATALOG).toHaveLength(23);
    for (const catalog of [EQUIPMENT_CATALOG, WEAPON_CATALOG, ARMOR_CATALOG, SHIELD_CATALOG, SERVICE_CATALOG]) {
      expect(new Set(catalog.map((entry) => entry.id)).size).toBe(catalog.length);
      expect(catalog.every((entry) => entry.name.trim() && entry.price.trim())).toBe(true);
    }
    expect(WEAPON_CATALOG.filter((weapon) => weapon.name === "Adaga").map((weapon) => weapon.damage)).toEqual(["1d4", "1d6"]);
    const unlistedWeaponProperties = [...new Set(WEAPON_CATALOG.flatMap((weapon) => weapon.properties).filter((property) => !WEAPON_PROPERTY_CATALOG.some((known) => property === known.name || property.startsWith(`${known.name} (`))))];
    expect(WEAPON_PROPERTY_CATALOG).toHaveLength(7);
    expect(unlistedWeaponProperties).toEqual(["Uma Mão"]);
    expect(ARMOR_CATALOG.find((armor) => armor.id === "armadura-completa")).toMatchObject({ durability: 30, absorption: 7, absorptionLimit: 14 });
    expect(SHIELD_CATALOG.find((shield) => shield.id === "escudo-pesado")).toMatchObject({ durability: 8, blockBonus: "+3", minimumPhysique: "d8" });
    expect(ARMOR_CATALOG_RULES.length).toBeGreaterThan(0);
    expect(SHIELD_CATALOG_RULES.length).toBeGreaterThan(0);
  });

  it("keeps condition names, categories, intensity data, and references consultative", () => {
    expect(CONDITION_CATALOG).toHaveLength(25);
    expect(new Set(CONDITION_CATALOG.map((condition) => condition.id)).size).toBe(CONDITION_CATALOG.length);
    expect(CONDITION_CATALOG.every((condition) => condition.name.trim() && condition.category.trim() && condition.description.trim() && condition.effects.length > 0)).toBe(true);
    expect(CONDITION_CATALOG.find((condition) => condition.id === "sangrando")?.intensityLevels?.map((level) => level.effect)).toEqual([
      "—", "1 PV por turno", "2 PV por turno", "3 PV por turno", "4 PV por turno",
    ]);
    expect(CONDITION_CATALOG.find((condition) => condition.id === "exausto")?.intensityLevels).toHaveLength(6);
    expect(CONDITION_GENERAL_RULES.length).toBeGreaterThan(0);
  });

  it("keeps training tracks and abilities uniquely identified and cross-referenced", () => {
    expect(TRAINING_CATALOG).toHaveLength(7);
    expect(TRAINING_ABILITY_CATALOG).toHaveLength(14);
    expect(TRAINING_CATALOG.find((track) => track.track === "Artista")?.id).toBe("artista");
    expect(findCatalogEntryByIdOrName(TRAINING_ABILITY_CATALOG, "Chamativo")?.id).toBe("chamativo");
    expect(new Set(TRAINING_CATALOG.map((track) => track.id)).size).toBe(TRAINING_CATALOG.length);
    expect(new Set(TRAINING_ABILITY_CATALOG.map((ability) => ability.id)).size).toBe(TRAINING_ABILITY_CATALOG.length);
    expect(TRAINING_CATALOG.every((track) => track.description.trim().length > 0)).toBe(true);
    for (const track of TRAINING_CATALOG) {
      expect(track.abilityIds).toHaveLength(2);
      for (const abilityId of track.abilityIds) {
        expect(TRAINING_ABILITY_CATALOG.some((ability) => ability.id === abilityId && ability.trackId === track.id)).toBe(true);
      }
    }
    for (const ability of TRAINING_ABILITY_CATALOG) {
      expect(TRAINING_CATALOG.some((track) => track.id === ability.trackId && track.abilityIds.includes(ability.id))).toBe(true);
      expect(ability.level).toBe(1);
      expect(ability.description.trim().length).toBeGreaterThan(0);
      expect(ability.effects?.length).toBeGreaterThan(0);
    }
    expect(TRAINING_ABILITY_CATALOG.filter((ability) => ability.trackId === "artista").map((ability) => ability.name)).toEqual(["Chamativo", "Último Ato"]);
    expect(TRAINING_ABILITY_CATALOG.filter((ability) => ability.type === "passiva")).toHaveLength(6);
  });

  it("retains the documented dice and leaves unavailable or out-of-scope catalogs empty", () => {
    expect(DIE_CATALOG.map((die) => die.value)).toEqual(["d4", "d6", "d8", "d10", "d12"]);
    expect(INITIAL_ATTRIBUTE_DICE).toEqual(["d4", "d6", "d8", "d10"]);
    expect(TALENT_CATALOG).toEqual([]);
  });
});
