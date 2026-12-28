import { describe, expect, it } from "vitest";
import { filterPlayerAccountOptions, playerAccountOptionLabel } from "./player-account-options";
import type { CharacterProfileOption } from "@/types/characters";

const accounts: CharacterProfileOption[] = [
  { id: "one", role: "jogador", displayName: "Ana Silva", email: "ana@example.test", status: "active", profilePresent: true },
  { id: "two", role: "jogador", displayName: null, email: "bruno@example.test", status: "pending", profilePresent: true },
  { id: "orphan", role: "jogador", displayName: null, email: "missing@example.test", status: "inconsistent", profilePresent: false },
];

describe("player account selector presentation and search", () => {
  it("uses name first, email second, and email as the primary fallback without displaying UUIDs", () => {
    expect(playerAccountOptionLabel(accounts[0])).toBe("Ana Silva · ana@example.test · Conta ativa");
    expect(playerAccountOptionLabel(accounts[1])).toBe("bruno@example.test · Convite pendente");
    expect(playerAccountOptionLabel(accounts[0])).not.toContain(accounts[0].id);
  });

  it("searches both names and email addresses and hides account rows without profiles from new links", () => {
    expect(filterPlayerAccountOptions(accounts, "ana", "").map((account) => account.id)).toEqual(["one"]);
    expect(filterPlayerAccountOptions(accounts, "BRUNO@EXAMPLE.TEST", "").map((account) => account.id)).toEqual(["two"]);
    expect(filterPlayerAccountOptions(accounts, "missing", "")).toEqual([]);
    expect(filterPlayerAccountOptions(accounts, "missing", "orphan").map((account) => account.id)).toEqual(["orphan"]);
  });
});
