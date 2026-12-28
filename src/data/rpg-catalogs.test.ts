import { describe, expect, it } from "vitest";
import {
  ATTRIBUTE_CATALOG,
  DIE_CATALOG,
  ETHNICITY_CATALOG,
  ETHNIC_TALENT_CATALOG,
  findCatalogEntryByIdOrName,
  INITIAL_ATTRIBUTE_DICE,
  learningSkillCatalog,
  LEARNING_DICE_BY_MIND,
  ORIGIN_CATALOG,
  PROFILE_CATALOG,
  REALM_CATALOG,
  SKILL_CATALOG,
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
    expect(ETHNICITY_CATALOG).toHaveLength(11);
    expect(ETHNIC_TALENT_CATALOG).toHaveLength(9);
    expect(new Set(ETHNICITY_CATALOG.map((entry) => entry.id)).size).toBe(ETHNICITY_CATALOG.length);
    for (const ethnicity of ETHNICITY_CATALOG) {
      if (ethnicity.parentId) expect(ETHNICITY_CATALOG.some((parent) => parent.id === ethnicity.parentId)).toBe(true);
      if (ethnicity.talentId) expect(ETHNIC_TALENT_CATALOG.some((talent) => talent.id === ethnicity.talentId)).toBe(true);
    }
    expect(ETHNICITY_CATALOG.find((entry) => entry.id === "mestico")?.talentId).toBe("sangue-misturado");
    expect(ETHNICITY_CATALOG.filter((entry) => entry.parentId === "edain")).toHaveLength(5);
    expect(ETHNICITY_CATALOG.filter((entry) => entry.parentId === "haedrim")).toHaveLength(3);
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
    expect(findCatalogEntryByIdOrName(ETHNICITY_CATALOG, "Edaín")?.id).toBe("edain");
    expect(findCatalogEntryByIdOrName(SKILL_CATALOG, "Atletismo")?.id).toBe("atletismo");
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
    expect(REALM_CATALOG).toEqual([]);
    expect(TALENT_CATALOG).toEqual([]);
  });
});
