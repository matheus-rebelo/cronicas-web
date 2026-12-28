import { describe, expect, it } from "vitest";
import { parseMasterCharacterInput, parsePlayerCharacterInput } from "./characters";
import { emptyCharacterEditorValue } from "../../types/characters";

describe("character input validation", () => {
  it("accepts manually entered values without checking mechanical compatibility", () => {
    const result = parseMasterCharacterInput({
      ...emptyCharacterEditorValue,
      name: "Ficha manual",
      mechanics: {
        ...emptyCharacterEditorValue.mechanics,
        ethnicity: "Valor livre A",
        origin: "Valor livre B",
        profile: "Valor livre C",
        additionalSkills: [{ name: "Perícia escrita manualmente", die: "d6" }],
      },
    });

    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value.mechanics.ethnicity).toBe("Valor livre A");
  });

  it("rejects malformed structural values without applying mechanical limits", () => {
    const result = parseMasterCharacterInput({
      ...emptyCharacterEditorValue,
      items: [{ ...emptyCharacterEditorValue.items, quantity: "not-a-number" }],
    });

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain("numérico");
  });

  it("accepts only player-editable data and does not return mechanical fields", () => {
    const result = parsePlayerCharacterInput({
      playerData: emptyCharacterEditorValue.playerData,
      items: [],
      conditions: [],
      mechanics: { attributes: { fisico: "tampering" }, languages: { imperialKnown: true, nativeDialect: "caenori", additionalLanguages: ["fanari"] } },
      languages: { imperialKnown: true, nativeDialect: "caenori", additionalLanguages: ["fanari"] },
      gmNotes: ["must not be accepted"],
      trainingAbilities: [{ track: "forged", name: "forged" }],
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value).not.toHaveProperty("mechanics");
      expect(result.value).not.toHaveProperty("gmNotes");
      expect(result.value).not.toHaveProperty("trainingAbilities");
    }
  });

  it("preserves selected training catalog identifiers in the master character payload", () => {
    const result = parseMasterCharacterInput({
      ...emptyCharacterEditorValue,
      mechanics: {
        ...emptyCharacterEditorValue.mechanics,
        trainingAbilities: [{ track: "artista", name: "chamativo" }, { track: "lutador", name: "combo-de-golpes" }],
      },
    });

    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value.mechanics.trainingAbilities).toEqual([
      { track: "artista", name: "chamativo" },
      { track: "lutador", name: "combo-de-golpes" },
    ]);
  });

  it("accepts manual language records and supplies empty defaults for legacy sheets", () => {
    const current = parseMasterCharacterInput({
      ...emptyCharacterEditorValue,
      mechanics: {
        ...emptyCharacterEditorValue.mechanics,
        ethnicity: "edain",
        languages: { imperialKnown: true, nativeDialect: "caenori", additionalLanguages: ["galanor", "Idioma personalizado"] },
      },
    });
    const legacyMechanics = { ...emptyCharacterEditorValue.mechanics };
    delete (legacyMechanics as Partial<typeof legacyMechanics>).languages;
    const legacy = parseMasterCharacterInput({ ...emptyCharacterEditorValue, mechanics: legacyMechanics });

    expect(current.ok).toBe(true);
    if (current.ok) {
      expect(current.value.mechanics.ethnicity).toBe("edain");
      expect(current.value.mechanics.languages).toEqual({
        imperialKnown: true, nativeDialect: "caenori", additionalLanguages: ["galanor", "Idioma personalizado"],
      });
    }
    expect(legacy.ok).toBe(true);
    if (legacy.ok) expect(legacy.value.mechanics.languages).toEqual({ imperialKnown: false, nativeDialect: "", additionalLanguages: [] });
  });

  it("preserves catalog identifiers, custom inventory values, conditions, and numeric zero", () => {
    const result = parseMasterCharacterInput({
      ...emptyCharacterEditorValue,
      items: [{ itemName: "espada-longa", details: "anotação", category: "Armas Pesadas", section: "weapons", quantity: "1", isEquipped: true, durabilityCurrent: "0", durabilityMax: "0" }],
      conditions: [{ conditionName: "sangrando", intensity: "1", details: "registrado manualmente" }],
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.items[0]).toEqual({ itemName: "espada-longa", details: "anotação", category: "Armas Pesadas", section: "weapons", quantity: "1", isEquipped: true, durabilityCurrent: "0", durabilityMax: "0" });
      expect(result.value.conditions[0]).toEqual({ conditionName: "sangrando", intensity: "1", details: "registrado manualmente" });
    }
  });

  it("preserves zero values as entered and distinct from empty fields", () => {
    const result = parsePlayerCharacterInput({
      playerData: { ...emptyCharacterEditorValue.playerData, resources: { ...emptyCharacterEditorValue.playerData.resources, pv: "0", pvMax: "0" } },
      items: [{ itemName: "", details: "", category: "", section: "", quantity: "0", isEquipped: false, durabilityCurrent: "0", durabilityMax: "0" }],
      conditions: [],
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.playerData.resources.pv).toBe("0");
      expect(result.value.items[0]?.quantity).toBe("0");
      expect(result.value.items[0]?.durabilityCurrent).toBe("0");
    }
  });
});
