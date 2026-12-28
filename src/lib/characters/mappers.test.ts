import { describe, expect, it } from "vitest";
import { mapCharacterDerived, mapCharacterLanguages, mapCharacterResources, mapTrainingAbilities } from "./mappers";
import { decodeCharacterItemDetails, encodeCharacterItemDetails } from "./item-metadata";

describe("character persistence mappings", () => {
  it("loads zero-valued current and maximum resources without turning them into empty fields", () => {
    expect(mapCharacterResources({
      pv_current: "0", pv_max: "0", pe_current: "0", pe_max: "0", pm_current: "0", pm_max: "0",
      copper: "0", silver: "0", gold: "0",
    })).toMatchObject({ pv: "0", pvMax: "0", pe: "0", peMax: "0", pm: "0", pmMax: "0", copper: "0", silver: "0", gold: "0" });
  });

  it("loads stored snake_case secondary values and keeps compatibility with camelCase data", () => {
    expect(mapCharacterDerived({ natural_defense: "0", displacement: "0", action_dice: "0" })).toEqual({
      naturalDefense: "0", displacement: "0", actionDice: "0",
    });
    expect(mapCharacterDerived({ naturalDefense: "11", actionDice: "3" })).toEqual({
      naturalDefense: "11", displacement: "", actionDice: "3",
    });
  });

  it("round-trips catalog ids and legacy manual training ability names", () => {
    expect(mapTrainingAbilities([
      { track: "artista", name: "chamativo" },
      { track: "Trilha anterior", name: "Habilidade personalizada" },
    ])).toEqual([
      { track: "artista", name: "chamativo" },
      { track: "Trilha anterior", name: "Habilidade personalizada" },
    ]);
  });

  it("loads language records and defaults older JSONB sheets to empty language knowledge", () => {
    expect(mapCharacterLanguages({
      imperialKnown: true,
      nativeDialect: "caenori",
      additionalLanguages: ["imperial", "galanor", "Idioma personalizado"],
    })).toEqual({
      imperialKnown: true,
      nativeDialect: "caenori",
      additionalLanguages: ["imperial", "galanor", "Idioma personalizado"],
    });
    expect(mapCharacterLanguages(undefined)).toEqual({ imperialKnown: false, nativeDialect: "", additionalLanguages: [] });
  });

  it("round-trips custom inventory category metadata without changing legacy details", () => {
    const custom = { category: "Ferramentas de exploração", section: "inventory", details: "Feito sob medida" };
    expect(decodeCharacterItemDetails(encodeCharacterItemDetails(custom))).toEqual(custom);
    expect(decodeCharacterItemDetails("nota anterior de inventário")).toEqual({ category: "", section: "", details: "nota anterior de inventário" });
    const ordinaryJsonText = JSON.stringify({ category: "não é envelope", details: "conteúdo legado" });
    expect(decodeCharacterItemDetails(ordinaryJsonText).details).toBe(ordinaryJsonText);
  });
});
