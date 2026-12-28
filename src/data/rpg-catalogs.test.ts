import { describe, expect, it } from "vitest";
import { ATTRIBUTE_CATALOG, DIE_CATALOG, ETHNICITY_CATALOG, INITIAL_ATTRIBUTE_DICE, LEARNING_DICE_BY_MIND, ORIGIN_CATALOG, PROFILE_CATALOG, REALM_CATALOG, SKILL_CATALOG, TALENT_CATALOG, TRAINING_CATALOG } from "./rpg-catalogs";

describe("documented RPG reference data", () => {
  it("includes only documented dice, attributes, and initial profile references", () => {
    expect(DIE_CATALOG.map((die) => die.value)).toEqual(["d4", "d6", "d8", "d10", "d12"]);
    expect(INITIAL_ATTRIBUTE_DICE).toEqual(["d4", "d6", "d8", "d10"]);
    expect(ATTRIBUTE_CATALOG.map((attribute) => attribute.label)).toEqual(["Físico", "Agilidade", "Mente", "Alma"]);
    expect(PROFILE_CATALOG.map((profile) => [profile.name, profile.ability, profile.initialEssence])).toEqual([
      ["Impetuoso", "Ímpeto", "5"],
      ["Obstinado", "Perseverança", "5"],
      ["Adaptativo", "Versatilidade", "4"],
      ["Prudente", "Cálculo", "3"],
      ["Oportunista", "Brecha", "3"],
    ]);
  });

  it("keeps incomplete official catalogs empty instead of fabricating entries", () => {
    expect(ORIGIN_CATALOG).toEqual([]);
    expect(ETHNICITY_CATALOG).toEqual([]);
    expect(REALM_CATALOG).toEqual([]);
    expect(SKILL_CATALOG).toEqual([]);
    expect(TALENT_CATALOG).toEqual([]);
    expect(TRAINING_CATALOG).toEqual([]);
    expect(LEARNING_DICE_BY_MIND.d4).toEqual(["d8", "d8", "d6", "d6"]);
  });
});
