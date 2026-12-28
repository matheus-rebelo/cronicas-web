import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("character editor identity across dynamic route changes", () => {
  it("remounts the editor when the character id changes for both roles", () => {
    const masterPage = readFileSync(resolve(process.cwd(), "src/app/mestre/personagens/[id]/page.tsx"), "utf8");
    const playerPage = readFileSync(resolve(process.cwd(), "src/app/jogador/personagens/[id]/page.tsx"), "utf8");

    expect(masterPage).toContain("<CharacterEditor key={result.data.id}");
    expect(playerPage).toContain("<CharacterEditor key={result.data.id}");
  });
});
