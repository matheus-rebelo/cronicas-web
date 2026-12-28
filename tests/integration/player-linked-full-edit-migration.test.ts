import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("linked player full-ficha edit migration", () => {
  it("scopes update to the linked PJ and preserves administrative identity fields only", () => {
    const sql = readFileSync(resolve(process.cwd(), "supabase/migrations/20261228140000_allow_linked_player_full_sheet_edits.sql"), "utf8");
    expect(sql).toContain("for update to authenticated");
    expect(sql).toContain("character_type = 'pj'");
    expect(sql).toContain("player_id = (select auth.uid())");
    expect(sql).toContain("(select public.current_profile_role()) = 'jogador'");
    for (const field of ["id", "created_by", "player_id", "character_type", "status", "created_at"]) {
      expect(sql).toContain(`new.${field} := old.${field};`);
    }
    expect(sql).toContain("new.updated_at := now();");
    expect(sql).not.toContain("new.mechanical_data := old.mechanical_data");
    expect(sql).toContain("create or replace function public.protect_player_character_resource_maxima()");
    expect(sql).toMatch(/protect_player_character_resource_maxima\([\s\S]*?begin\s+return new;\s+end;/i);
    expect(sql).not.toMatch(/new\.(pv_max|pe_max|pm_max|realm_origin|moral_current|modifiers)\s*:=\s*old\./);
    expect(sql).not.toContain("service_role");
  });
});
