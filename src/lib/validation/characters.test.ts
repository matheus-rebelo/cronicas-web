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
        skills: "Perícia escrita manualmente",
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
      mechanics: { attributes: { fisico: "tampering" } },
      gmNotes: ["must not be accepted"],
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value).not.toHaveProperty("mechanics");
      expect(result.value).not.toHaveProperty("gmNotes");
    }
  });
});
