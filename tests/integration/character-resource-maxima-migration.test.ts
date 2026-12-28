import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("player resource maxima migration", () => {
  it("preserves existing maxima on player updates and clears them on player inserts", () => {
    const sql = readFileSync(
      resolve(process.cwd(), "supabase/migrations/20261227190000_protect_character_resource_maxima.sql"),
      "utf8",
    );
    expect(sql).toContain("before insert or update on public.character_player_data");
    expect(sql).toContain("new.pv_max := old.pv_max");
    expect(sql).toContain("new.pe_max := old.pe_max");
    expect(sql).toContain("new.pm_max := old.pm_max");
    expect(sql).toContain("new.pv_max := ''");
    expect(sql).toContain("new.pe_max := ''");
    expect(sql).toContain("new.pm_max := ''");
    expect(sql).toContain("(select public.current_profile_role()) = 'jogador'");
  });
});
