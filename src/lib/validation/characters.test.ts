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

  it("requires a positive safe version token for updates while allowing version zero on creation", () => {
    const creation = parseMasterCharacterInput({ ...emptyCharacterEditorValue, name: "Nova ficha" });
    const stalePayload = parseMasterCharacterInput({
      ...emptyCharacterEditorValue,
      id: "33333333-3333-4333-8333-333333333333",
      version: 0,
      name: "Ficha antiga",
    });
    expect(creation.ok).toBe(true);
    expect(stalePayload.ok).toBe(false);
    if (!stalePayload.ok) expect(stalePayload.error).toContain("Versão");
  });

  it("accepts full player-owned sheet data while excluding admin fields and notes", () => {
    const result = parsePlayerCharacterInput({
      version: 4,
      name: "Jogador editou",
      age: "34",
      playerData: emptyCharacterEditorValue.playerData,
      items: [],
      conditions: [],
      mechanics: { ...emptyCharacterEditorValue.mechanics, attributes: { fisico: "tampering", agilidade: "", mente: "", alma: "" }, languages: { imperialKnown: true, nativeDialect: "caenori", additionalLanguages: ["fanari"] } },
      gmNotes: ["must not be accepted"],
      characterType: "npc",
      status: "arquivado",
      playerId: "someone else",
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.name).toBe("Jogador editou");
      expect(result.value.age).toBe("34");
      expect(result.value.mechanics.attributes.fisico).toBe("tampering");
      expect(result.value.mechanics.languages.nativeDialect).toBe("caenori");
      expect(result.value).not.toHaveProperty("gmNotes");
      expect(result.value).not.toHaveProperty("trainingAbilities");
      expect(result.value).not.toHaveProperty("characterType");
      expect(result.value).not.toHaveProperty("status");
      expect(result.value).not.toHaveProperty("playerId");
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
      ...emptyCharacterEditorValue,
      version: 1,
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
